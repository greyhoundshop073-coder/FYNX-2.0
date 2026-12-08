import assert from 'node:assert/strict';
import { Pool } from 'pg';
import { OutboxDispatcher } from '../src/outbox-dispatcher.service';

if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
  throw new Error('Refusing outbox integration tests outside isolated POC PostgreSQL');
}

const schema = `fynx_outbox_poc_${process.pid}_${Date.now()}`;
process.env.POC_MESSAGING_SCHEMA = schema;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20 });
const q = (name: string) => `"${schema}"."${name}"`;
const dispatcher = new OutboxDispatcher({ pool } as never);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForStart(started: Promise<void>, label: string): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      started,
      new Promise<void>((_resolve, reject) => {
        timeout = setTimeout(() => reject(new Error(label)), 10_000);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

async function seed(eventKey: string, payload: Record<string, unknown> = {}) {
  await pool.query(
    `INSERT INTO ${q('outbox')} (event_key,event_type,aggregate_id,payload)
     VALUES ($1,'poc.test',$1,$2::jsonb)`,
    [eventKey, JSON.stringify(payload)],
  );
}

async function main() {
  try {
    await pool.query(`CREATE SCHEMA "${schema}"`);
    await pool.query(`
      CREATE TABLE ${q('outbox')} (
        id bigserial PRIMARY KEY,
        event_key text NOT NULL UNIQUE,
        event_type text NOT NULL,
        aggregate_id text NOT NULL,
        payload jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        published_at timestamptz,
        attempts integer NOT NULL DEFAULT 0,
        available_at timestamptz NOT NULL DEFAULT now(),
        locked_until timestamptz,
        lock_token uuid,
        last_error text,
        dead_lettered_at timestamptz
      )`);
    await pool.query(`
      CREATE TABLE ${q('outbox_deliveries')} (
        event_key text PRIMARY KEY,
        event_type text NOT NULL,
        aggregate_id text NOT NULL,
        payload jsonb NOT NULL,
        delivered_at timestamptz NOT NULL DEFAULT now()
      )`);

    // Two workers must not claim the same event concurrently.
    for (let i = 0; i < 20; i++) await seed(`parallel-${i}`, { i });
    const effects = new Map<string, number>();
    const idempotentSink = async (event: { eventKey: string; eventType: string; aggregateId: string; payload: Record<string, unknown> }) => {
      const inserted = await pool.query(
        `INSERT INTO ${q('outbox_deliveries')} (event_key,event_type,aggregate_id,payload)
         VALUES ($1,$2,$3,$4::jsonb)
         ON CONFLICT (event_key) DO UPDATE SET event_key = EXCLUDED.event_key
         WHERE ${q('outbox_deliveries')}.event_type IS NOT DISTINCT FROM EXCLUDED.event_type
           AND ${q('outbox_deliveries')}.aggregate_id IS NOT DISTINCT FROM EXCLUDED.aggregate_id
           AND ${q('outbox_deliveries')}.payload IS NOT DISTINCT FROM EXCLUDED.payload
         RETURNING event_key`,
        [event.eventKey, event.eventType, event.aggregateId, JSON.stringify(event.payload)],
      );
      if (inserted.rowCount !== 1) throw new Error('delivery key was reused with different event data');
      effects.set(event.eventKey, (effects.get(event.eventKey) ?? 0) + 1);
    };
    const [workerA, workerB] = await Promise.all([
      dispatcher.dispatchBatch(idempotentSink, { limit: 20 }),
      dispatcher.dispatchBatch(idempotentSink, { limit: 20 }),
    ]);
    assert.equal(workerA.claimed + workerB.claimed, 20);
    assert.equal(workerA.delivered + workerB.delivered, 20);
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM ${q('outbox_deliveries')}`)).rows[0].n, 20);
    assert.ok([...effects.values()].every((count) => count === 1));
    process.stdout.write('PASS outbox concurrent claims: two workers claimed and delivered 20 events exactly once at the idempotent sink\n');

    // Retry after handler failure: exponential delay is persisted, then made
    // immediately eligible here to keep the integration test deterministic.
    await seed('retry-once');
    const failed = await dispatcher.dispatchBatch(async (event) => {
      if (event.eventKey === 'retry-once') {
        throw new Error('intentional transient failure; token=synthetic-secret-must-not-persist');
      }
    }, { limit: 1 });
    assert.equal(failed.failed, 1);
    assert.equal(failed.deadLettered, 0);
    const retryState = await pool.query(`SELECT attempts,last_error,published_at,dead_lettered_at FROM ${q('outbox')} WHERE event_key='retry-once'`);
    assert.equal(retryState.rows[0].attempts, 1);
    assert.equal(retryState.rows[0].last_error, 'DELIVERY_FAILED');
    assert.equal(String(retryState.rows[0].last_error).includes('synthetic-secret'), false);
    assert.equal(retryState.rows[0].published_at, null);
    assert.equal(retryState.rows[0].dead_lettered_at, null);
    await pool.query(`UPDATE ${q('outbox')} SET available_at=now() WHERE event_key='retry-once'`);
    const retried = await dispatcher.dispatchBatch(idempotentSink, { limit: 1 });
    assert.equal(retried.delivered, 1);
    process.stdout.write('PASS outbox retry: transient handler failure records error and is retried successfully\n');

    // Simulate a worker dying after claiming: an expired lease is reclaimable.
    await seed('abandoned-lease');
    await pool.query(
      `UPDATE ${q('outbox')} SET lock_token='00000000-0000-4000-8000-000000000001', locked_until=now()-interval '1 second' WHERE event_key='abandoned-lease'`,
    );
    const recovered = await dispatcher.dispatchBatch(idempotentSink, { limit: 1 });
    assert.equal(recovered.delivered, 1);
    const recoveredRow = await pool.query(`SELECT published_at,lock_token FROM ${q('outbox')} WHERE event_key='abandoned-lease'`);
    assert.ok(recoveredRow.rows[0].published_at);
    assert.equal(recoveredRow.rows[0].lock_token, null);
    process.stdout.write('PASS outbox lease recovery: event abandoned by a dead worker is reclaimed after lease expiry\n');

    // Simulate a process crash after an external side effect but before ack.
    // Delivery key makes the retry safe: one business effect, two attempts.
    await seed('crash-after-effect');
    let firstAttempt = true;
    const crashAfterEffect = async (event: { eventKey: string; eventType: string; aggregateId: string; payload: Record<string, unknown> }) => {
      await idempotentSink(event);
      if (firstAttempt) {
        firstAttempt = false;
        throw new Error('simulated crash after side effect before acknowledgement');
      }
    };
    const first = await dispatcher.dispatchBatch(crashAfterEffect, { limit: 1 });
    assert.equal(first.failed, 1);
    await pool.query(`UPDATE ${q('outbox')} SET available_at=now() WHERE event_key='crash-after-effect'`);
    const second = await dispatcher.dispatchBatch(crashAfterEffect, { limit: 1 });
    assert.equal(second.delivered, 1);
    const duplicateSafe = await pool.query(`
      SELECT o.attempts,o.published_at,d.event_key
      FROM ${q('outbox')} o JOIN ${q('outbox_deliveries')} d ON d.event_key=o.event_key
      WHERE o.event_key='crash-after-effect'`);
    assert.equal(duplicateSafe.rows[0].attempts, 2);
    assert.ok(duplicateSafe.rows[0].published_at);
    process.stdout.write('PASS outbox crash window: retry after side-effect-before-ack produces one idempotent consumer effect\n');
    // Exercise the worker's real POC inbox sink as well as the injectable
    // handler contract above.
    await seed('worker-inbox-delivery', { channel: 'synthetic' });
    const workerSink = await dispatcher.dispatchToPocInbox({ limit: 1 });
    assert.equal(workerSink.delivered, 1);
    const inboxRow = await pool.query(
      `SELECT event_key,event_type,aggregate_id,payload FROM ${q('outbox_deliveries')} WHERE event_key='worker-inbox-delivery'`,
    );
    assert.equal(inboxRow.rowCount, 1);
    assert.equal(inboxRow.rows[0].event_type, 'poc.test');
    assert.equal(inboxRow.rows[0].payload.channel, 'synthetic');
    process.stdout.write('PASS worker inbox: dispatcher persists an idempotent POC delivery record\n');

    // Reusing a delivery key with conflicting metadata must fail closed.
    // The previous inbox row must remain intact and the outbox row unacknowledged.
    await seed('worker-inbox-conflict', { channel: 'expected' });
    await pool.query(
      `INSERT INTO ${q('outbox_deliveries')} (event_key,event_type,aggregate_id,payload)
       VALUES ('worker-inbox-conflict','poc.test','wrong-aggregate','{"channel":"different"}'::jsonb)`,
    );
    const conflict = await dispatcher.dispatchToPocInbox({ limit: 1 });
    assert.equal(conflict.failed, 1);
    const preserved = await pool.query(
      `SELECT event_type,aggregate_id,payload FROM ${q('outbox_deliveries')} WHERE event_key='worker-inbox-conflict'`,
    );
    assert.equal(preserved.rows[0].aggregate_id, 'wrong-aggregate');
    assert.equal(preserved.rows[0].payload.channel, 'different');
    const unacknowledged = await pool.query(
      `SELECT published_at,last_error,dead_lettered_at FROM ${q('outbox')} WHERE event_key='worker-inbox-conflict'`,
    );
    assert.equal(unacknowledged.rows[0].published_at, null);
    assert.equal(unacknowledged.rows[0].last_error, 'DELIVERY_FAILED');
    assert.equal(unacknowledged.rows[0].dead_lettered_at, null);
    process.stdout.write('PASS inbox conflict: duplicate key with conflicting data is rejected without overwrite or acknowledgement\\n');

    // A worker must not reserve a sequential batch of future events. A
    // second worker should be able to claim the second event while worker A is
    // still handling the first.
    await seed('batch-first');
    await seed('batch-second');
    let markFirstStarted!: () => void;
    const firstEventStarted = new Promise<void>((resolve) => { markFirstStarted = resolve; });
    const firstBatchPromise = dispatcher.dispatchBatch(async (event) => {
      if (event.eventKey === 'batch-first') {
        markFirstStarted();
        await pause(750);
      } else {
        throw new Error('worker A must not retain a preclaimed later batch event');
      }
    }, { limit: 2, leaseSeconds: 5 });
    await waitForStart(firstEventStarted, 'batch lease test did not start its first handler');
    let secondWorkerEvent: string | undefined;
    const secondBatchWorker = await dispatcher.dispatchBatch(async (event) => {
      secondWorkerEvent = event.eventKey;
    }, { limit: 1, leaseSeconds: 5 });
    assert.equal(secondBatchWorker.claimed, 1);
    assert.equal(secondBatchWorker.delivered, 1);
    assert.equal(secondWorkerEvent, 'batch-second', 'the waiting event must remain available to another worker');
    const firstBatchWorker = await firstBatchPromise;
    assert.equal(firstBatchWorker.claimed, 1);
    assert.equal(firstBatchWorker.delivered, 1);
    const batchLeaseState = await pool.query(`SELECT event_key,attempts,published_at FROM ${q('outbox')} WHERE event_key IN ('batch-first','batch-second') ORDER BY id`);
    assert.deepEqual(batchLeaseState.rows.map((row) => ({ eventKey: row.event_key, attempts: row.attempts, published: Boolean(row.published_at) })), [
      { eventKey: 'batch-first', attempts: 1, published: true },
      { eventKey: 'batch-second', attempts: 1, published: true },
    ]);
    process.stdout.write('PASS outbox sequential batch claims: a second worker can claim the next event without duplicate reservation\n');

    // A handler longer than the original lease must keep its claim. A second
    // worker must not duplicate the effect while the first worker is still active.
    await pool.query(`UPDATE ${q('outbox')} SET available_at=now()+interval '1 hour' WHERE event_key='worker-inbox-conflict'`);
    await seed('lease-heartbeat');
    let markHandlerStarted!: () => void;
    const handlerStarted = new Promise<void>((resolve) => { markHandlerStarted = resolve; });
    const firstWorkerPromise = dispatcher.dispatchBatch(async (event) => {
      markHandlerStarted();
      assert.equal(event.eventKey, 'lease-heartbeat');
      await pause(6500);
    }, { limit: 1, leaseSeconds: 5 });
    await waitForStart(handlerStarted, 'slow-handler lease test did not start its first handler');
    await pause(5500);
    let secondHandlerCalled = false;
    const secondWorker = await dispatcher.dispatchBatch(async () => {
      secondHandlerCalled = true;
    }, { limit: 1, leaseSeconds: 5 });
    assert.equal(secondWorker.claimed, 0, 'the in-flight event lease must be renewed before expiry');
    assert.equal(secondHandlerCalled, false, 'a second worker must not run the same event handler');
    const firstWorker = await firstWorkerPromise;
    assert.equal(firstWorker.delivered, 1);
    const heartbeatState = await pool.query(`SELECT attempts,published_at FROM ${q('outbox')} WHERE event_key='lease-heartbeat'`);
    assert.equal(heartbeatState.rows[0].attempts, 1);
    assert.ok(heartbeatState.rows[0].published_at);
    process.stdout.write('PASS outbox lease heartbeat: slow handler retains ownership and is not concurrently reclaimed\n');

    // A poison event must stop retrying after the configured bound. Its
    // handler error text is deliberately sensitive and must never be stored.
    await seed('poison-event');
    const firstPoisonAttempt = await dispatcher.dispatchBatch(async () => {
      throw new Error('bearer=do-not-store-this-secret');
    }, { limit: 1, maxAttempts: 2 });
    assert.equal(firstPoisonAttempt.failed, 1);
    assert.equal(firstPoisonAttempt.deadLettered, 0);
    await pool.query(`UPDATE ${q('outbox')} SET available_at=now() WHERE event_key='poison-event'`);
    const secondPoisonAttempt = await dispatcher.dispatchBatch(async () => {
      throw new Error('bearer=do-not-store-this-secret');
    }, { limit: 1, maxAttempts: 2 });
    assert.equal(secondPoisonAttempt.failed, 1);
    assert.equal(secondPoisonAttempt.deadLettered, 1);
    const poisonState = await pool.query(
      `SELECT attempts,published_at,last_error,dead_lettered_at
       FROM ${q('outbox')} WHERE event_key='poison-event'`,
    );
    assert.equal(poisonState.rows[0].attempts, 2);
    assert.equal(poisonState.rows[0].published_at, null);
    assert.equal(poisonState.rows[0].last_error, 'DELIVERY_FAILED');
    assert.ok(poisonState.rows[0].dead_lettered_at);
    assert.equal(String(poisonState.rows[0].last_error).includes('do-not-store-this-secret'), false);
    const afterDeadLetter = await dispatcher.dispatchBatch(async () => {
      throw new Error('must not be retried');
    }, { limit: 1, maxAttempts: 2 });
    assert.equal(afterDeadLetter.claimed, 0);
    process.stdout.write('PASS outbox poison handling: bounded retries, dead-letter exclusion and safe error code\n');

    // Operator recovery: a dead letter must be visible, replayable once the
    // defect is fixed, and never replayable after it has been acknowledged.
    const deadLetters = await dispatcher.listDeadLetters();
    assert.equal(deadLetters.length, 1);
    assert.equal(deadLetters[0].eventKey, 'poison-event');
    assert.equal(deadLetters[0].lastError, 'DELIVERY_FAILED');
    assert.ok(deadLetters[0].deadLetteredAt);

    assert.equal(await dispatcher.replayDeadLetter('poison-event'), true);
    const replayState = await pool.query(
      `SELECT attempts,dead_lettered_at,last_error,published_at
       FROM ${q('outbox')} WHERE event_key='poison-event'`,
    );
    assert.equal(replayState.rows[0].attempts, 0, 'a replay must restore the full retry budget');
    assert.equal(replayState.rows[0].dead_lettered_at, null);
    assert.equal(replayState.rows[0].last_error, null);
    assert.equal(replayState.rows[0].published_at, null);
    const replayed = await dispatcher.dispatchBatch(idempotentSink, { limit: 1, maxAttempts: 2 });
    assert.equal(replayed.delivered, 1, 'a replayed event must be delivered once the handler succeeds');
    assert.equal(
      await dispatcher.replayDeadLetter('poison-event'),
      false,
      'an acknowledged event must never be replayed: that would duplicate the business effect',
    );
    assert.equal(await dispatcher.replayDeadLetter('no-such-event'), false);
    assert.equal((await dispatcher.listDeadLetters()).length, 0);
    process.stdout.write('PASS outbox dead-letter replay: operator requeue restores the retry budget and refuses acknowledged or unknown keys\n');

    // Retention: acknowledged rows past the window are purgeable, while pending
    // and dead-lettered rows are retained because they are still actionable
    // evidence.
    await seed('retention-acknowledged');
    await pool.query(
      `UPDATE ${q('outbox')} SET published_at = now() - interval '2 days' WHERE event_key='retention-acknowledged'`,
    );
    await seed('retention-pending');
    assert.equal(await dispatcher.purgeAcknowledgedDeliveries(86_400), 1);
    const retained = await pool.query(
      `SELECT event_key FROM ${q('outbox')}
       WHERE event_key IN ('retention-acknowledged','retention-pending','poison-event')
       ORDER BY event_key`,
    );
    assert.deepEqual(retained.rows.map((row) => row.event_key), ['poison-event', 'retention-pending']);
    process.stdout.write('PASS outbox retention: acknowledged rows past the window purge while pending and dead-lettered rows are retained\n');

    process.stdout.write('POSTGRES_OUTBOX_DISPATCHER_RESULT=PASS\n');
  } finally {
    await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`Outbox dispatcher POC failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

import type { INestApplication } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import request from 'supertest';
import type { Test } from 'supertest';
import { createApp } from '../../src/app.factory';
import { DatabaseService } from '../../src/platform/database/database.service';
import { UnitOfWork } from '../../src/platform/database/unit-of-work';
import { DomainError } from '../../src/platform/errors/domain-error';
import { buildHandlers } from '../../src/platform/outbox/handlers';
import { OutboxDispatcher } from '../../src/platform/outbox/outbox.dispatcher';
import { OutboxService, type OutboxRecord } from '../../src/platform/outbox/outbox.service';
import { configureTestEnv, testDatabaseUrl } from './test-env';
import { DEFAULT_MIGRATIONS_DIR, runMigrations } from '../../src/platform/database/migrator';

configureTestEnv();

const quietLogger = { log: () => undefined, warn: () => undefined, error: () => undefined };

let app: INestApplication;
let database: DatabaseService;
let outbox: OutboxService;
let unitOfWork: UnitOfWork;
let http: ReturnType<INestApplication['getHttpServer']>;

async function countRows(table: string): Promise<number> {
  const result = await database.query<{ count: string }>(`SELECT count(*)::text AS count FROM ${table}`);
  return Number(result.rows[0]?.count ?? '0');
}

function postEcho(body: unknown, key?: string): Test {
  const call = request(http).post('/api/v1/system/echo');
  if (key !== undefined) call.set('Idempotency-Key', key);
  // superagent's send() returns the same Test instance so .expect() stays chainable.
  return call.send(body as object) as Test;
}

function newDispatcher(handlers: ReadonlyMap<string, (event: OutboxRecord) => Promise<void>>) {
  return new OutboxDispatcher({
    outbox,
    handlers,
    workerId: 'worker-integration',
    batchSize: 25,
    maxAttempts: 5,
    lockSeconds: 60,
    pollMs: 10,
    logger: quietLogger,
  });
}

beforeAll(async () => {
  app = await createApp();
  await app.init();
  http = app.getHttpServer();
  database = app.get(DatabaseService);
  outbox = app.get(OutboxService);
  unitOfWork = app.get(UnitOfWork);

  const report = await database.migrate();
  expect(report.applied.length + report.skipped.length).toBeGreaterThanOrEqual(2);
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await database.query('TRUNCATE outbox_messages, idempotency_keys, processed_events');
});

describe('health contract', () => {
  it('reports liveness without depending on PostgreSQL', async () => {
    const response = await request(http).get('/api/v1/health').expect(200);
    expect(response.body.data.status).toBe('ok');
    expect(response.body.data.service).toBe('fynx-api');
    expect(response.body.meta.apiVersion).toBe('1');
    expect(typeof response.body.meta.requestId).toBe('string');
  });

  it('reports readiness with a real PostgreSQL round trip', async () => {
    const response = await request(http).get('/api/v1/health/ready').expect(200);
    expect(response.body.data.status).toBe('ready');
    expect(response.body.data.checks.database.ok).toBe(true);
    expect(response.body.data.checks.database.serverVersion).toMatch(/^1[0-9]/);
  });

  it('echoes a safe caller correlation id and replaces an unsafe one', async () => {
    const kept = await request(http).get('/api/v1/health').set('x-request-id', 'trace-abc-123').expect(200);
    expect(kept.headers['x-request-id']).toBe('trace-abc-123');
    expect(kept.body.meta.requestId).toBe('trace-abc-123');

    const replaced = await request(http).get('/api/v1/health').set('x-request-id', 'bad id with spaces').expect(200);
    expect(replaced.headers['x-request-id']).toMatch(/^req_[0-9a-f-]{36}$/);
  });
  it('propagates validated W3C trace context into the transactional outbox', async () => {
    const traceId = '4bf92f3577b34da6a3ce929d0e0e4736';
    const parentSpanId = '00f067aa0ba902b7';
    const response = await request(http)
      .post('/api/v1/system/echo')
      .set('x-request-id', 'trace-request-123')
      .set('traceparent', '00-' + traceId + '-' + parentSpanId + '-01')
      .set('Idempotency-Key', 'trace-propagation-1')
      .send({ message: 'trace propagation' })
      .expect(201);

    expect(response.headers['x-request-id']).toBe('trace-request-123');
    const stored = await database.query<{ headers: Record<string, string> }>(
      "SELECT headers FROM outbox_messages WHERE topic = 'system.echo.requested' AND idempotency_key = $1",
      ['trace-propagation-1'],
    );
    const headers = stored.rows[0]?.headers;
    expect(headers?.['x-fynx-request-id']).toBe('trace-request-123');
    expect(headers?.traceparent).toMatch(new RegExp('^00-' + traceId + '-[0-9a-f]{16}-01'));
    expect(headers?.traceparent).toHaveLength(55);
    expect(headers?.traceparent).not.toContain(parentSpanId);
  });
});

describe('idempotent write path', () => {
  it('requires an idempotency key on a retry-safe write', async () => {
    const response = await postEcho({ message: 'hello' }).expect(400);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
  });

  it('rejects an invalid body before touching the database', async () => {
    const response = await postEcho({ message: '' }, 'key-validation').expect(422);
    expect(response.body.error.code).toBe('VALIDATION_FAILED');
    expect(await countRows('outbox_messages')).toBe(0);
  });

  it('commits the write and its outbox event together', async () => {
    const response = await postEcho({ message: '  first  ' }, 'key-commit-1').expect(201);
    expect(response.body.data).toEqual({ accepted: true, message: 'first', replayed: false });
    expect(response.headers['idempotency-replayed']).toBe('false');

    const stats = await outbox.stats();
    expect(stats).toEqual({ pending: 1, in_flight: 0, delivered: 0, dead: 0 });
  });

  it('replays the stored response for a retried request instead of writing twice', async () => {
    const first = await postEcho({ message: 'retry me' }, 'key-replay-1').expect(201);
    const second = await postEcho({ message: 'retry me' }, 'key-replay-1').expect(201);

    expect(first.body.data.replayed).toBe(false);
    expect(second.body.data.replayed).toBe(true);
    expect(second.headers['idempotency-replayed']).toBe('true');
    expect(second.body.data.message).toBe(first.body.data.message);
    expect(await countRows('outbox_messages')).toBe(1);
    expect(await countRows('idempotency_keys')).toBe(1);
  });

  it('refuses to reuse a key for a different body', async () => {
    await postEcho({ message: 'original' }, 'key-reuse-1').expect(201);
    const response = await postEcho({ message: 'different' }, 'key-reuse-1').expect(409);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(await countRows('outbox_messages')).toBe(1);
  });

  it('serialises concurrent duplicates into one committed write', async () => {
    const attempts = await Promise.all(
      Array.from({ length: 5 }, () => postEcho({ message: 'concurrent' }, 'key-concurrent-1')),
    );

    expect(attempts.map((attempt) => attempt.status)).toEqual([201, 201, 201, 201, 201]);
    expect(attempts.filter((attempt) => attempt.body.data.replayed === false)).toHaveLength(1);
    expect(await countRows('outbox_messages')).toBe(1);
    expect(await countRows('idempotency_keys')).toBe(1);
  });

  it('rolls back the write, the reservation and the event when work fails', async () => {
    await expect(
      unitOfWork.run({ module: 'system', idempotencyKey: 'key-rollback-1', requestHash: 'hash' }, async (tx) => {
        await tx.query(
          `INSERT INTO processed_events (consumer, event_id) VALUES ('rollback-probe', gen_random_uuid())`,
        );
        throw new Error('work failed after writing');
      }),
    ).rejects.toThrow('work failed after writing');

    expect(await countRows('processed_events')).toBe(0);
    expect(await countRows('outbox_messages')).toBe(0);
    expect(await countRows('idempotency_keys')).toBe(0);
  });

  it('keeps outbox observability internal to backend services, not HTTP', async () => {
    const created = await postEcho({ message: 'observable' }, 'key-observe-1').expect(201);
    expect(created.body.data.accepted).toBe(true);

    const stored = await database.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM outbox_messages WHERE topic = $1',
      ['system.echo.requested'],
    );
    expect(Number(stored.rows[0]?.count)).toBe(1);

    // Ordinary authenticated members are not operator principals. Both former
    // inspection routes must remain absent until privileged step-up access exists.
    const stats = await request(http).get('/api/v1/system/outbox').expect(404);
    expect(JSON.stringify(stats.body)).not.toContain('observable');
    const id = await database.query<{ id: string }>(
      'SELECT id FROM outbox_messages WHERE topic = $1 LIMIT 1',
      ['system.echo.requested'],
    );
    const detail = await request(http).get(`/api/v1/system/outbox/${id.rows[0]?.id}`).expect(404);
    expect(JSON.stringify(detail.body)).not.toContain('system.echo.requested');
    expect(JSON.stringify(detail.body)).not.toContain('observable');
  });
});

describe('transaction ownership', () => {
  it('rejects a nested transaction instead of silently joining the outer one', async () => {
    await expect(
      database.withTransaction('platform', async () => database.withTransaction('platform', async () => undefined)),
    ).rejects.toMatchObject({ code: 'TRANSACTION_NESTED' });
  });

  it('rejects an invalid module owner', async () => {
    await expect(database.withTransaction('Not A Module', async () => undefined)).rejects.toBeInstanceOf(
      DomainError,
    );
  });

  it('records the owning module on the database session', async () => {
    const owner = await database.withTransaction('system', async (tx) => {
      const result = await tx.query<{ module: string }>("SELECT current_setting('fynx.module') AS module");
      return result.rows[0]?.module;
    });
    expect(owner).toBe('system');
  });
});

describe('migrations', () => {
  it('is a no-op on a second run', async () => {
    const report = await database.migrate();
    expect(report.applied).toEqual([]);
    expect(report.skipped.length).toBeGreaterThanOrEqual(2);
  });

  it('refuses to run when an applied migration was edited', async () => {
    const original = await database.query<{ checksum: string }>(
      "SELECT checksum FROM schema_migrations WHERE version = '0001'",
    );
    await database.query("UPDATE schema_migrations SET checksum = 'tampered' WHERE version = '0001'");
    try {
      await expect(database.migrate()).rejects.toMatchObject({ code: 'MIGRATION_CHECKSUM_MISMATCH' });
    } finally {
      await database.query('UPDATE schema_migrations SET checksum = $1 WHERE version = $2', [
        original.rows[0]?.checksum,
        '0001',
      ]);
    }
    await expect(database.migrate()).resolves.toMatchObject({ applied: [] });
  });
});


describe('migration concurrency safety', () => {
  it('serialises concurrent runners before reading and applying migration state', async () => {
    const schema = 'p2_migration_concurrency';
    await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await database.query(`CREATE SCHEMA ${schema}`);

    const migrationFiles = (await readdir(DEFAULT_MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();
    const migrationPool = new Pool({
      connectionString: testDatabaseUrl(),
      options: `-c search_path=${schema}`,
      max: 2,
    });

    try {
      const reports = await Promise.all([
        runMigrations(migrationPool),
        runMigrations(migrationPool),
      ]);

      expect(reports.reduce((count, report) => count + report.applied.length, 0)).toBe(migrationFiles.length);
      expect(reports.reduce((count, report) => count + report.skipped.length, 0)).toBe(migrationFiles.length);
      const versions = await migrationPool.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM schema_migrations',
      );
      expect(Number(versions.rows[0]?.count)).toBe(migrationFiles.length);
    } finally {
      await migrationPool.end();
      await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    }
  });
  it('releases the advisory lock after checksum validation fails', async () => {
    const schema = 'p2_migration_lock_release';
    await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await database.query(`CREATE SCHEMA ${schema}`);

    const migrationFiles = (await readdir(DEFAULT_MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();
    const connectionString = testDatabaseUrl();
    const firstPool = new Pool({
      connectionString,
      options: `-c search_path=${schema}`,
      max: 1,
    });
    const secondPool = new Pool({
      connectionString,
      options: `-c search_path=${schema} -c statement_timeout=3000`,
      max: 1,
    });

    try {
      const checksums = await Promise.all(migrationFiles.map(async (file) => {
        const sql = await readFile(path.join(DEFAULT_MIGRATIONS_DIR, file), 'utf8');
        return {
          file,
          version: file.split('_')[0]!,
          checksum: createHash('sha256').update(sql).digest('hex'),
        };
      }));
      const firstMigration = checksums[0];
      expect(firstMigration).toBeDefined();

      await firstPool.query(`
        CREATE TABLE schema_migrations (
          version text PRIMARY KEY,
          name text NOT NULL,
          checksum text NOT NULL,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      for (const migration of checksums) {
        await firstPool.query(
          'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
          [
            migration.version,
            migration.file,
            migration.file === firstMigration!.file ? 'deliberately-tampered' : migration.checksum,
          ],
        );
      }

      await expect(runMigrations(firstPool)).rejects.toMatchObject({
        code: 'MIGRATION_CHECKSUM_MISMATCH',
      });

      await firstPool.query(
        'UPDATE schema_migrations SET checksum = $1 WHERE version = $2',
        [firstMigration!.checksum, firstMigration!.version],
      );

      // A second Pool forces a different PostgreSQL session. If the first
      // runner failed to unlock in finally, this invocation would hit the
      // server-side statement timeout instead of acquiring the advisory lock.
      // All schema metadata is already present, so this test isolates lock
      // release and does not depend on executing migrations out of order.
      const report = await runMigrations(secondPool);
      expect(report.skipped).toHaveLength(migrationFiles.length);
      expect(report.applied).toHaveLength(0);
    } finally {
      await firstPool.end();
      await secondPool.end();
      await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    }
  });
});


describe('outbox claiming', () => {
  async function seed(count: number): Promise<void> {
    await database.withTransaction('platform', async (tx) => {
      for (let index = 0; index < count; index += 1) {
        await outbox.append(tx, {
          topic: 'system.echo.requested',
          payload: { index },
          idempotencyKey: `seed-${index}`,
        });
      }
    });
  }

  it('never hands the same message to two workers', async () => {
    await seed(12);
    const [workerA, workerB] = await Promise.all([
      outbox.claimBatch({ workerId: 'worker-a', limit: 10, lockSeconds: 60 }),
      outbox.claimBatch({ workerId: 'worker-b', limit: 10, lockSeconds: 60 }),
    ]);

    const ids = [...workerA, ...workerB].map((message) => message.id);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(workerA.every((message) => message.lockedBy === 'worker-a')).toBe(true);
    expect(workerB.every((message) => message.lockedBy === 'worker-b')).toBe(true);
    expect([...workerA, ...workerB].every((message) => message.attempts === 1)).toBe(true);
  });

  it('does not hand out a message before its backoff expires', async () => {
    await seed(1);
    const [message] = await outbox.claimBatch({ workerId: 'worker-a', limit: 5, lockSeconds: 60 });
    expect(message).toBeDefined();
    const failed = await outbox.markFailed(message!.id, 'transient', 5, 'worker-a', message!.leaseToken!);
    expect(failed?.status).toBe('pending');
    expect(failed?.attempts).toBe(1);
    expect(failed?.lastError).toBe('transient');

    const immediate = await outbox.claimBatch({ workerId: 'worker-b', limit: 5, lockSeconds: 60 });
    expect(immediate).toEqual([]);
  });

  it('dead-letters once the attempt budget is exhausted', async () => {
    await seed(1);
    const [message] = await outbox.claimBatch({ workerId: 'worker-a', limit: 5, lockSeconds: 60 });
    const dead = await outbox.markFailed(message!.id, 'permanent', 1, 'worker-a', message!.leaseToken!);
    expect(dead?.status).toBe('dead');
    expect(await outbox.claimBatch({ workerId: 'worker-b', limit: 5, lockSeconds: 60 })).toEqual([]);
  });

  it('reclaims a message whose worker died mid-flight', async () => {
    await seed(1);
    const [first] = await outbox.claimBatch({ workerId: 'worker-dead', limit: 5, lockSeconds: 5 });
    expect(first?.lockedBy).toBe('worker-dead');

    await new Promise((resolve) => setTimeout(resolve, 1100));
    const reclaimed = await outbox.claimBatch({ workerId: 'worker-alive', limit: 5, lockSeconds: 1 });
    expect(reclaimed).toHaveLength(1);
    expect(reclaimed[0]?.lockedBy).toBe('worker-alive');
    expect(reclaimed[0]?.attempts).toBe(2);
    expect(reclaimed[0]?.leaseToken).not.toBe(first?.leaseToken);
  });
});

describe('outbox worker lease ownership', () => {
  it('renews a long-running lease and prevents a second worker reclaiming it', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'slow handler' },
        idempotencyKey: 'lease-renewal',
      });
    });

    const [claimed] = await outbox.claimBatch({ workerId: 'worker-lease-a', limit: 1, lockSeconds: 1 });
    expect(claimed).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(await outbox.extendLocks('worker-lease-a', [claimed!])).toBe(1);
    await expect(
      outbox.claimBatch({ workerId: 'worker-lease-b', limit: 1, lockSeconds: 1 }),
    ).resolves.toEqual([]);
    await expect(outbox.markDelivered(claimed!.id, 'worker-lease-a', claimed!.leaseToken!)).resolves.toBe(true);
    await expect(outbox.markDelivered(claimed!.id, 'worker-lease-b', claimed!.leaseToken!)).resolves.toBe(false);
  });

  it('rejects a different worker attempting to acknowledge or fail a message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'owner check' },
        idempotencyKey: 'lease-owner-check',
      });
    });

    const [claimed] = await outbox.claimBatch({ workerId: 'worker-owner-a', limit: 1, lockSeconds: 60 });
    expect(claimed).toBeDefined();

    await expect(outbox.markDelivered(claimed!.id, 'worker-owner-b', claimed!.leaseToken!)).resolves.toBe(false);
    await expect(outbox.markFailed(claimed!.id, 'wrong owner', 1, 'worker-owner-b', claimed!.leaseToken!)).resolves.toBeNull();
    expect(await outbox.extendLocks('worker-owner-b', [claimed!])).toBe(0);

    const current = await outbox.findById(claimed!.id);
    expect(current).toMatchObject({ status: 'in_flight', lockedBy: 'worker-owner-a' });
    await expect(outbox.markFailed(claimed!.id, 'owned failure', 5, 'worker-owner-a', claimed!.leaseToken!)).resolves.toMatchObject({
      status: 'pending',
      lockedBy: null,
    });
  });

  it('does not renew a stale lease token after another worker reclaims the message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'stale renewal' },
        idempotencyKey: 'lease-stale-renewal',
      });
    });

    const [stale] = await outbox.claimBatch({ workerId: 'worker-stale-renewal', limit: 1, lockSeconds: 1 });
    expect(stale).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const [current] = await outbox.claimBatch({ workerId: 'worker-current-renewal', limit: 1, lockSeconds: 1 });
    expect(current?.id).toBe(stale?.id);
    expect(current?.leaseToken).not.toBe(stale?.leaseToken);

    await expect(outbox.extendLocks('worker-stale-renewal', [stale!])).resolves.toBe(0);
    await expect(outbox.extendLocks('worker-current-renewal', [current!])).resolves.toBe(1);
    await expect(outbox.markDelivered(current!.id, 'worker-current-renewal', current!.leaseToken!)).resolves.toBe(true);
  });

  it('rejects a stale claim token after another worker reclaims the message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, { topic: 'system.echo.requested', payload: { message: 'fenced' }, idempotencyKey: 'lease-token-fence' });
    });
    const [stale] = await outbox.claimBatch({ workerId: 'worker-stale', limit: 1, lockSeconds: 1 });
    expect(stale?.leaseToken).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const [current] = await outbox.claimBatch({ workerId: 'worker-current', limit: 1, lockSeconds: 1 });
    expect(current?.id).toBe(stale?.id);
    expect(current?.leaseToken).not.toBe(stale?.leaseToken);
    await expect(outbox.markDelivered(stale!.id, 'worker-stale', stale!.leaseToken!)).resolves.toBe(false);
    await expect(outbox.markFailed(stale!.id, 'late failure', 5, 'worker-stale', stale!.leaseToken!)).resolves.toBeNull();
    await expect(outbox.markDelivered(current!.id, 'worker-current', current!.leaseToken!)).resolves.toBe(true);
    await expect(outbox.findById(current!.id)).resolves.toMatchObject({ status: 'delivered', lockedBy: null, leaseToken: null });
  });
});

describe('worker delivery', () => {
  it('delivers an outbox event and marks it delivered', async () => {
    await postEcho({ message: 'deliver me' }, 'key-deliver-1').expect(201);
    const dispatcher = newDispatcher(buildHandlers(app));

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 1, failed: 0 });
    expect(await outbox.stats()).toEqual({ pending: 0, in_flight: 0, delivered: 1, dead: 0 });
    expect(await countRows('processed_events')).toBe(1);
  });

  it('applies the effect once even when the same event is delivered twice', async () => {
    await postEcho({ message: 'exactly once' }, 'key-dedupe-1').expect(201);
    let applied = 0;
    const dispatcher = newDispatcher(
      buildHandlers(app, {
        'system.echo.requested': async () => {
          applied += 1;
        },
      }),
    );

    await dispatcher.runOnce();
    await database.query("UPDATE outbox_messages SET status = 'pending', available_at = now()");
    await dispatcher.runOnce();

    expect(applied).toBe(1);
    expect(await countRows('processed_events')).toBe(1);
  });

  it('keeps a failing event retryable without storing downstream error contents', async () => {
    await postEcho({ message: 'will fail' }, 'key-failure-1').expect(201);
    const dispatcher = newDispatcher(
      buildHandlers(app, {
        'system.echo.requested': async () => {
          throw new Error('downstream exploded');
        },
      }),
    );

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; attempts: number; last_error: string }>(
      'SELECT status, attempts, last_error FROM outbox_messages',
    );
    expect(row.rows[0]).toMatchObject({ status: 'pending', attempts: 1, last_error: 'Consumer handler failed (Error)' });

    await database.query('UPDATE outbox_messages SET available_at = now()');
    await dispatcher.runOnce();
    const retried = await database.query<{ attempts: number }>('SELECT attempts FROM outbox_messages');
    expect(retried.rows[0]?.attempts).toBe(2);
  });

  it('dead-letters a topic that has no consumer', async () => {
    await postEcho({ message: 'orphan' }, 'key-orphan-1').expect(201);
    const dispatcher = newDispatcher(new Map());

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; last_error: string }>(
      'SELECT status, last_error FROM outbox_messages',
    );
    expect(row.rows[0]?.status).toBe('dead');
    expect(row.rows[0]?.last_error).toContain('No handler registered');
  });
});

describe('outbox throughput smoke benchmark', () => {
  it('measures the current PostgreSQL outbox claim/ack path with eight concurrent workers', async () => {
    const jobCount = 250;
    const workerCount = 8;
    const batchSize = 8;
    const topic = 'benchmark.outbox';
    const prefix = `p2-003-${randomUUID()}`;
    const claimLatenciesMs: number[] = [];
    const acknowledgementLatenciesMs: number[] = [];
    let emptyClaimPolls = 0;
    let claimed = 0;
    let delivered = 0;

    await database.query(
      `INSERT INTO outbox_messages (topic, payload, headers, idempotency_key)
       SELECT $1, jsonb_build_object('sequence', generated.sequence), '{}'::jsonb, $2 || '-' || generated.sequence::text
         FROM generate_series(1, $3::int) AS generated(sequence)`,
      [topic, prefix, jobCount],
    );

    const startedAt = performance.now();
    try {
      await Promise.all(
        Array.from({ length: workerCount }, async (_, workerIndex) => {
          const workerId = `benchmark-${prefix}-${workerIndex}`;
          while (true) {
            const claimStarted = performance.now();
            const batch = await outbox.claimBatch({ workerId, limit: batchSize, lockSeconds: 60 });
            const claimElapsedMs = performance.now() - claimStarted;
            if (batch.length === 0) {
              emptyClaimPolls += 1;
              break;
            }
            claimLatenciesMs.push(claimElapsedMs);

            const acknowledgementStarted = performance.now();
            const results = await Promise.all(
              batch.map((record) => outbox.markDelivered(record.id, workerId, record.leaseToken!)),
            );
            acknowledgementLatenciesMs.push(performance.now() - acknowledgementStarted);
            if (!results.every(Boolean)) throw new Error('Benchmark acknowledgement lost its lease.');
            claimed += batch.length;
            delivered += results.length;
          }
        }),
      );

      const elapsedMs = performance.now() - startedAt;
      const statusRows = await database.query<{ status: string; count: string }>(
        `SELECT status, count(*)::text AS count
           FROM outbox_messages
          WHERE topic = $1 AND idempotency_key LIKE $2
          GROUP BY status`,
        [topic, `${prefix}-%`],
      );
      const statuses = Object.fromEntries(statusRows.rows.map((row) => [row.status, Number(row.count)]));
      const attemptRows = await database.query<{ incorrect: string }>(
        `SELECT count(*)::text AS incorrect
           FROM outbox_messages
          WHERE topic = $1 AND idempotency_key LIKE $2 AND attempts <> 1`,
        [topic, `${prefix}-%`],
      );
      const percentile = (samples: number[], fraction: number): number => {
        const sorted = [...samples].sort((left, right) => left - right);
        return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)] ?? 0;
      };
      const result = {
        workload: 'synthetic PostgreSQL outbox claim + acknowledgement (no-op handler)',
        jobs: jobCount,
        workers: workerCount,
        batchSize,
        elapsedMs: Number(elapsedMs.toFixed(2)),
        throughputJobsPerSecond: Number((delivered / (elapsedMs / 1000)).toFixed(2)),
        claimLatencyMs: {
          p50: Number(percentile(claimLatenciesMs, 0.5).toFixed(2)),
          p95: Number(percentile(claimLatenciesMs, 0.95).toFixed(2)),
        },
        acknowledgementLatencyMs: {
          p50: Number(percentile(acknowledgementLatenciesMs, 0.5).toFixed(2)),
          p95: Number(percentile(acknowledgementLatenciesMs, 0.95).toFixed(2)),
        },
        claimBatches: claimLatenciesMs.length,
        emptyClaimPolls,
        acknowledgementBatches: acknowledgementLatenciesMs.length,
        claimed,
        delivered,
        statuses,
        rowsWithUnexpectedAttempts: Number(attemptRows.rows[0]?.incorrect ?? '0'),
      };
      console.log(`FYNX_OUTBOX_BENCHMARK ${JSON.stringify(result)}`);

      expect(claimed).toBe(jobCount);
      expect(delivered).toBe(jobCount);
      expect(statuses).toEqual({ delivered: jobCount });
      expect(Number(attemptRows.rows[0]?.incorrect ?? '0')).toBe(0);
    } finally {
      await database.query(
        'DELETE FROM outbox_messages WHERE topic = $1 AND idempotency_key LIKE $2',
        [topic, `${prefix}-%`],
      );
    }
  }, 60_000);
});));
    expect(headers?.traceparent).not.toContain(parentSpanId);
  });
});

describe('idempotent write path', () => {
  it('requires an idempotency key on a retry-safe write', async () => {
    const response = await postEcho({ message: 'hello' }).expect(400);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
  });

  it('rejects an invalid body before touching the database', async () => {
    const response = await postEcho({ message: '' }, 'key-validation').expect(422);
    expect(response.body.error.code).toBe('VALIDATION_FAILED');
    expect(await countRows('outbox_messages')).toBe(0);
  });

  it('commits the write and its outbox event together', async () => {
    const response = await postEcho({ message: '  first  ' }, 'key-commit-1').expect(201);
    expect(response.body.data).toEqual({ accepted: true, message: 'first', replayed: false });
    expect(response.headers['idempotency-replayed']).toBe('false');

    const stats = await outbox.stats();
    expect(stats).toEqual({ pending: 1, in_flight: 0, delivered: 0, dead: 0 });
  });

  it('replays the stored response for a retried request instead of writing twice', async () => {
    const first = await postEcho({ message: 'retry me' }, 'key-replay-1').expect(201);
    const second = await postEcho({ message: 'retry me' }, 'key-replay-1').expect(201);

    expect(first.body.data.replayed).toBe(false);
    expect(second.body.data.replayed).toBe(true);
    expect(second.headers['idempotency-replayed']).toBe('true');
    expect(second.body.data.message).toBe(first.body.data.message);
    expect(await countRows('outbox_messages')).toBe(1);
    expect(await countRows('idempotency_keys')).toBe(1);
  });

  it('refuses to reuse a key for a different body', async () => {
    await postEcho({ message: 'original' }, 'key-reuse-1').expect(201);
    const response = await postEcho({ message: 'different' }, 'key-reuse-1').expect(409);
    expect(response.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    expect(await countRows('outbox_messages')).toBe(1);
  });

  it('serialises concurrent duplicates into one committed write', async () => {
    const attempts = await Promise.all(
      Array.from({ length: 5 }, () => postEcho({ message: 'concurrent' }, 'key-concurrent-1')),
    );

    expect(attempts.map((attempt) => attempt.status)).toEqual([201, 201, 201, 201, 201]);
    expect(attempts.filter((attempt) => attempt.body.data.replayed === false)).toHaveLength(1);
    expect(await countRows('outbox_messages')).toBe(1);
    expect(await countRows('idempotency_keys')).toBe(1);
  });

  it('rolls back the write, the reservation and the event when work fails', async () => {
    await expect(
      unitOfWork.run({ module: 'system', idempotencyKey: 'key-rollback-1', requestHash: 'hash' }, async (tx) => {
        await tx.query(
          `INSERT INTO processed_events (consumer, event_id) VALUES ('rollback-probe', gen_random_uuid())`,
        );
        throw new Error('work failed after writing');
      }),
    ).rejects.toThrow('work failed after writing');

    expect(await countRows('processed_events')).toBe(0);
    expect(await countRows('outbox_messages')).toBe(0);
    expect(await countRows('idempotency_keys')).toBe(0);
  });

  it('keeps outbox observability internal to backend services, not HTTP', async () => {
    const created = await postEcho({ message: 'observable' }, 'key-observe-1').expect(201);
    expect(created.body.data.accepted).toBe(true);

    const stored = await database.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM outbox_messages WHERE topic = $1',
      ['system.echo.requested'],
    );
    expect(Number(stored.rows[0]?.count)).toBe(1);

    // Ordinary authenticated members are not operator principals. Both former
    // inspection routes must remain absent until privileged step-up access exists.
    const stats = await request(http).get('/api/v1/system/outbox').expect(404);
    expect(JSON.stringify(stats.body)).not.toContain('observable');
    const id = await database.query<{ id: string }>(
      'SELECT id FROM outbox_messages WHERE topic = $1 LIMIT 1',
      ['system.echo.requested'],
    );
    const detail = await request(http).get(`/api/v1/system/outbox/${id.rows[0]?.id}`).expect(404);
    expect(JSON.stringify(detail.body)).not.toContain('system.echo.requested');
    expect(JSON.stringify(detail.body)).not.toContain('observable');
  });
});

describe('transaction ownership', () => {
  it('rejects a nested transaction instead of silently joining the outer one', async () => {
    await expect(
      database.withTransaction('platform', async () => database.withTransaction('platform', async () => undefined)),
    ).rejects.toMatchObject({ code: 'TRANSACTION_NESTED' });
  });

  it('rejects an invalid module owner', async () => {
    await expect(database.withTransaction('Not A Module', async () => undefined)).rejects.toBeInstanceOf(
      DomainError,
    );
  });

  it('records the owning module on the database session', async () => {
    const owner = await database.withTransaction('system', async (tx) => {
      const result = await tx.query<{ module: string }>("SELECT current_setting('fynx.module') AS module");
      return result.rows[0]?.module;
    });
    expect(owner).toBe('system');
  });
});

describe('migrations', () => {
  it('is a no-op on a second run', async () => {
    const report = await database.migrate();
    expect(report.applied).toEqual([]);
    expect(report.skipped.length).toBeGreaterThanOrEqual(2);
  });

  it('refuses to run when an applied migration was edited', async () => {
    const original = await database.query<{ checksum: string }>(
      "SELECT checksum FROM schema_migrations WHERE version = '0001'",
    );
    await database.query("UPDATE schema_migrations SET checksum = 'tampered' WHERE version = '0001'");
    try {
      await expect(database.migrate()).rejects.toMatchObject({ code: 'MIGRATION_CHECKSUM_MISMATCH' });
    } finally {
      await database.query('UPDATE schema_migrations SET checksum = $1 WHERE version = $2', [
        original.rows[0]?.checksum,
        '0001',
      ]);
    }
    await expect(database.migrate()).resolves.toMatchObject({ applied: [] });
  });
});


describe('migration concurrency safety', () => {
  it('serialises concurrent runners before reading and applying migration state', async () => {
    const schema = 'p2_migration_concurrency';
    await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await database.query(`CREATE SCHEMA ${schema}`);

    const migrationFiles = (await readdir(DEFAULT_MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();
    const migrationPool = new Pool({
      connectionString: testDatabaseUrl(),
      options: `-c search_path=${schema}`,
      max: 2,
    });

    try {
      const reports = await Promise.all([
        runMigrations(migrationPool),
        runMigrations(migrationPool),
      ]);

      expect(reports.reduce((count, report) => count + report.applied.length, 0)).toBe(migrationFiles.length);
      expect(reports.reduce((count, report) => count + report.skipped.length, 0)).toBe(migrationFiles.length);
      const versions = await migrationPool.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM schema_migrations',
      );
      expect(Number(versions.rows[0]?.count)).toBe(migrationFiles.length);
    } finally {
      await migrationPool.end();
      await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    }
  });
  it('releases the advisory lock after checksum validation fails', async () => {
    const schema = 'p2_migration_lock_release';
    await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await database.query(`CREATE SCHEMA ${schema}`);

    const migrationFiles = (await readdir(DEFAULT_MIGRATIONS_DIR)).filter((file) => file.endsWith('.sql')).sort();
    const connectionString = testDatabaseUrl();
    const firstPool = new Pool({
      connectionString,
      options: `-c search_path=${schema}`,
      max: 1,
    });
    const secondPool = new Pool({
      connectionString,
      options: `-c search_path=${schema} -c statement_timeout=3000`,
      max: 1,
    });

    try {
      const checksums = await Promise.all(migrationFiles.map(async (file) => {
        const sql = await readFile(path.join(DEFAULT_MIGRATIONS_DIR, file), 'utf8');
        return {
          file,
          version: file.split('_')[0]!,
          checksum: createHash('sha256').update(sql).digest('hex'),
        };
      }));
      const firstMigration = checksums[0];
      expect(firstMigration).toBeDefined();

      await firstPool.query(`
        CREATE TABLE schema_migrations (
          version text PRIMARY KEY,
          name text NOT NULL,
          checksum text NOT NULL,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      for (const migration of checksums) {
        await firstPool.query(
          'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
          [
            migration.version,
            migration.file,
            migration.file === firstMigration!.file ? 'deliberately-tampered' : migration.checksum,
          ],
        );
      }

      await expect(runMigrations(firstPool)).rejects.toMatchObject({
        code: 'MIGRATION_CHECKSUM_MISMATCH',
      });

      await firstPool.query(
        'UPDATE schema_migrations SET checksum = $1 WHERE version = $2',
        [firstMigration!.checksum, firstMigration!.version],
      );

      // A second Pool forces a different PostgreSQL session. If the first
      // runner failed to unlock in finally, this invocation would hit the
      // server-side statement timeout instead of acquiring the advisory lock.
      // All schema metadata is already present, so this test isolates lock
      // release and does not depend on executing migrations out of order.
      const report = await runMigrations(secondPool);
      expect(report.skipped).toHaveLength(migrationFiles.length);
      expect(report.applied).toHaveLength(0);
    } finally {
      await firstPool.end();
      await secondPool.end();
      await database.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    }
  });
});


describe('outbox claiming', () => {
  async function seed(count: number): Promise<void> {
    await database.withTransaction('platform', async (tx) => {
      for (let index = 0; index < count; index += 1) {
        await outbox.append(tx, {
          topic: 'system.echo.requested',
          payload: { index },
          idempotencyKey: `seed-${index}`,
        });
      }
    });
  }

  it('never hands the same message to two workers', async () => {
    await seed(12);
    const [workerA, workerB] = await Promise.all([
      outbox.claimBatch({ workerId: 'worker-a', limit: 10, lockSeconds: 60 }),
      outbox.claimBatch({ workerId: 'worker-b', limit: 10, lockSeconds: 60 }),
    ]);

    const ids = [...workerA, ...workerB].map((message) => message.id);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(workerA.every((message) => message.lockedBy === 'worker-a')).toBe(true);
    expect(workerB.every((message) => message.lockedBy === 'worker-b')).toBe(true);
    expect([...workerA, ...workerB].every((message) => message.attempts === 1)).toBe(true);
  });

  it('does not hand out a message before its backoff expires', async () => {
    await seed(1);
    const [message] = await outbox.claimBatch({ workerId: 'worker-a', limit: 5, lockSeconds: 60 });
    expect(message).toBeDefined();
    const failed = await outbox.markFailed(message!.id, 'transient', 5, 'worker-a', message!.leaseToken!);
    expect(failed?.status).toBe('pending');
    expect(failed?.attempts).toBe(1);
    expect(failed?.lastError).toBe('transient');

    const immediate = await outbox.claimBatch({ workerId: 'worker-b', limit: 5, lockSeconds: 60 });
    expect(immediate).toEqual([]);
  });

  it('dead-letters once the attempt budget is exhausted', async () => {
    await seed(1);
    const [message] = await outbox.claimBatch({ workerId: 'worker-a', limit: 5, lockSeconds: 60 });
    const dead = await outbox.markFailed(message!.id, 'permanent', 1, 'worker-a', message!.leaseToken!);
    expect(dead?.status).toBe('dead');
    expect(await outbox.claimBatch({ workerId: 'worker-b', limit: 5, lockSeconds: 60 })).toEqual([]);
  });

  it('reclaims a message whose worker died mid-flight', async () => {
    await seed(1);
    const [first] = await outbox.claimBatch({ workerId: 'worker-dead', limit: 5, lockSeconds: 5 });
    expect(first?.lockedBy).toBe('worker-dead');

    await new Promise((resolve) => setTimeout(resolve, 1100));
    const reclaimed = await outbox.claimBatch({ workerId: 'worker-alive', limit: 5, lockSeconds: 1 });
    expect(reclaimed).toHaveLength(1);
    expect(reclaimed[0]?.lockedBy).toBe('worker-alive');
    expect(reclaimed[0]?.attempts).toBe(2);
    expect(reclaimed[0]?.leaseToken).not.toBe(first?.leaseToken);
  });
});

describe('outbox worker lease ownership', () => {
  it('renews a long-running lease and prevents a second worker reclaiming it', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'slow handler' },
        idempotencyKey: 'lease-renewal',
      });
    });

    const [claimed] = await outbox.claimBatch({ workerId: 'worker-lease-a', limit: 1, lockSeconds: 1 });
    expect(claimed).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(await outbox.extendLocks('worker-lease-a', [claimed!])).toBe(1);
    await expect(
      outbox.claimBatch({ workerId: 'worker-lease-b', limit: 1, lockSeconds: 1 }),
    ).resolves.toEqual([]);
    await expect(outbox.markDelivered(claimed!.id, 'worker-lease-a', claimed!.leaseToken!)).resolves.toBe(true);
    await expect(outbox.markDelivered(claimed!.id, 'worker-lease-b', claimed!.leaseToken!)).resolves.toBe(false);
  });

  it('rejects a different worker attempting to acknowledge or fail a message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'owner check' },
        idempotencyKey: 'lease-owner-check',
      });
    });

    const [claimed] = await outbox.claimBatch({ workerId: 'worker-owner-a', limit: 1, lockSeconds: 60 });
    expect(claimed).toBeDefined();

    await expect(outbox.markDelivered(claimed!.id, 'worker-owner-b', claimed!.leaseToken!)).resolves.toBe(false);
    await expect(outbox.markFailed(claimed!.id, 'wrong owner', 1, 'worker-owner-b', claimed!.leaseToken!)).resolves.toBeNull();
    expect(await outbox.extendLocks('worker-owner-b', [claimed!])).toBe(0);

    const current = await outbox.findById(claimed!.id);
    expect(current).toMatchObject({ status: 'in_flight', lockedBy: 'worker-owner-a' });
    await expect(outbox.markFailed(claimed!.id, 'owned failure', 5, 'worker-owner-a', claimed!.leaseToken!)).resolves.toMatchObject({
      status: 'pending',
      lockedBy: null,
    });
  });

  it('does not renew a stale lease token after another worker reclaims the message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, {
        topic: 'system.echo.requested',
        payload: { message: 'stale renewal' },
        idempotencyKey: 'lease-stale-renewal',
      });
    });

    const [stale] = await outbox.claimBatch({ workerId: 'worker-stale-renewal', limit: 1, lockSeconds: 1 });
    expect(stale).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const [current] = await outbox.claimBatch({ workerId: 'worker-current-renewal', limit: 1, lockSeconds: 1 });
    expect(current?.id).toBe(stale?.id);
    expect(current?.leaseToken).not.toBe(stale?.leaseToken);

    await expect(outbox.extendLocks('worker-stale-renewal', [stale!])).resolves.toBe(0);
    await expect(outbox.extendLocks('worker-current-renewal', [current!])).resolves.toBe(1);
    await expect(outbox.markDelivered(current!.id, 'worker-current-renewal', current!.leaseToken!)).resolves.toBe(true);
  });

  it('rejects a stale claim token after another worker reclaims the message', async () => {
    await database.withTransaction('platform', async (tx) => {
      await outbox.append(tx, { topic: 'system.echo.requested', payload: { message: 'fenced' }, idempotencyKey: 'lease-token-fence' });
    });
    const [stale] = await outbox.claimBatch({ workerId: 'worker-stale', limit: 1, lockSeconds: 1 });
    expect(stale?.leaseToken).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const [current] = await outbox.claimBatch({ workerId: 'worker-current', limit: 1, lockSeconds: 1 });
    expect(current?.id).toBe(stale?.id);
    expect(current?.leaseToken).not.toBe(stale?.leaseToken);
    await expect(outbox.markDelivered(stale!.id, 'worker-stale', stale!.leaseToken!)).resolves.toBe(false);
    await expect(outbox.markFailed(stale!.id, 'late failure', 5, 'worker-stale', stale!.leaseToken!)).resolves.toBeNull();
    await expect(outbox.markDelivered(current!.id, 'worker-current', current!.leaseToken!)).resolves.toBe(true);
    await expect(outbox.findById(current!.id)).resolves.toMatchObject({ status: 'delivered', lockedBy: null, leaseToken: null });
  });
});

describe('worker delivery', () => {
  it('delivers an outbox event and marks it delivered', async () => {
    await postEcho({ message: 'deliver me' }, 'key-deliver-1').expect(201);
    const dispatcher = newDispatcher(buildHandlers(app));

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 1, failed: 0 });
    expect(await outbox.stats()).toEqual({ pending: 0, in_flight: 0, delivered: 1, dead: 0 });
    expect(await countRows('processed_events')).toBe(1);
  });

  it('applies the effect once even when the same event is delivered twice', async () => {
    await postEcho({ message: 'exactly once' }, 'key-dedupe-1').expect(201);
    let applied = 0;
    const dispatcher = newDispatcher(
      buildHandlers(app, {
        'system.echo.requested': async () => {
          applied += 1;
        },
      }),
    );

    await dispatcher.runOnce();
    await database.query("UPDATE outbox_messages SET status = 'pending', available_at = now()");
    await dispatcher.runOnce();

    expect(applied).toBe(1);
    expect(await countRows('processed_events')).toBe(1);
  });

  it('keeps a failing event retryable without storing downstream error contents', async () => {
    await postEcho({ message: 'will fail' }, 'key-failure-1').expect(201);
    const dispatcher = newDispatcher(
      buildHandlers(app, {
        'system.echo.requested': async () => {
          throw new Error('downstream exploded');
        },
      }),
    );

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; attempts: number; last_error: string }>(
      'SELECT status, attempts, last_error FROM outbox_messages',
    );
    expect(row.rows[0]).toMatchObject({ status: 'pending', attempts: 1, last_error: 'Consumer handler failed (Error)' });

    await database.query('UPDATE outbox_messages SET available_at = now()');
    await dispatcher.runOnce();
    const retried = await database.query<{ attempts: number }>('SELECT attempts FROM outbox_messages');
    expect(retried.rows[0]?.attempts).toBe(2);
  });

  it('dead-letters a topic that has no consumer', async () => {
    await postEcho({ message: 'orphan' }, 'key-orphan-1').expect(201);
    const dispatcher = newDispatcher(new Map());

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; last_error: string }>(
      'SELECT status, last_error FROM outbox_messages',
    );
    expect(row.rows[0]?.status).toBe('dead');
    expect(row.rows[0]?.last_error).toContain('No handler registered');
  });
});

describe('outbox throughput smoke benchmark', () => {
  it('measures the current PostgreSQL outbox claim/ack path with eight concurrent workers', async () => {
    const jobCount = 250;
    const workerCount = 8;
    const batchSize = 8;
    const topic = 'benchmark.outbox';
    const prefix = `p2-003-${randomUUID()}`;
    const claimLatenciesMs: number[] = [];
    const acknowledgementLatenciesMs: number[] = [];
    let emptyClaimPolls = 0;
    let claimed = 0;
    let delivered = 0;

    await database.query(
      `INSERT INTO outbox_messages (topic, payload, headers, idempotency_key)
       SELECT $1, jsonb_build_object('sequence', generated.sequence), '{}'::jsonb, $2 || '-' || generated.sequence::text
         FROM generate_series(1, $3::int) AS generated(sequence)`,
      [topic, prefix, jobCount],
    );

    const startedAt = performance.now();
    try {
      await Promise.all(
        Array.from({ length: workerCount }, async (_, workerIndex) => {
          const workerId = `benchmark-${prefix}-${workerIndex}`;
          while (true) {
            const claimStarted = performance.now();
            const batch = await outbox.claimBatch({ workerId, limit: batchSize, lockSeconds: 60 });
            const claimElapsedMs = performance.now() - claimStarted;
            if (batch.length === 0) {
              emptyClaimPolls += 1;
              break;
            }
            claimLatenciesMs.push(claimElapsedMs);

            const acknowledgementStarted = performance.now();
            const results = await Promise.all(
              batch.map((record) => outbox.markDelivered(record.id, workerId, record.leaseToken!)),
            );
            acknowledgementLatenciesMs.push(performance.now() - acknowledgementStarted);
            if (!results.every(Boolean)) throw new Error('Benchmark acknowledgement lost its lease.');
            claimed += batch.length;
            delivered += results.length;
          }
        }),
      );

      const elapsedMs = performance.now() - startedAt;
      const statusRows = await database.query<{ status: string; count: string }>(
        `SELECT status, count(*)::text AS count
           FROM outbox_messages
          WHERE topic = $1 AND idempotency_key LIKE $2
          GROUP BY status`,
        [topic, `${prefix}-%`],
      );
      const statuses = Object.fromEntries(statusRows.rows.map((row) => [row.status, Number(row.count)]));
      const attemptRows = await database.query<{ incorrect: string }>(
        `SELECT count(*)::text AS incorrect
           FROM outbox_messages
          WHERE topic = $1 AND idempotency_key LIKE $2 AND attempts <> 1`,
        [topic, `${prefix}-%`],
      );
      const percentile = (samples: number[], fraction: number): number => {
        const sorted = [...samples].sort((left, right) => left - right);
        return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)] ?? 0;
      };
      const result = {
        workload: 'synthetic PostgreSQL outbox claim + acknowledgement (no-op handler)',
        jobs: jobCount,
        workers: workerCount,
        batchSize,
        elapsedMs: Number(elapsedMs.toFixed(2)),
        throughputJobsPerSecond: Number((delivered / (elapsedMs / 1000)).toFixed(2)),
        claimLatencyMs: {
          p50: Number(percentile(claimLatenciesMs, 0.5).toFixed(2)),
          p95: Number(percentile(claimLatenciesMs, 0.95).toFixed(2)),
        },
        acknowledgementLatencyMs: {
          p50: Number(percentile(acknowledgementLatenciesMs, 0.5).toFixed(2)),
          p95: Number(percentile(acknowledgementLatenciesMs, 0.95).toFixed(2)),
        },
        claimBatches: claimLatenciesMs.length,
        emptyClaimPolls,
        acknowledgementBatches: acknowledgementLatenciesMs.length,
        claimed,
        delivered,
        statuses,
        rowsWithUnexpectedAttempts: Number(attemptRows.rows[0]?.incorrect ?? '0'),
      };
      console.log(`FYNX_OUTBOX_BENCHMARK ${JSON.stringify(result)}`);

      expect(claimed).toBe(jobCount);
      expect(delivered).toBe(jobCount);
      expect(statuses).toEqual({ delivered: jobCount });
      expect(Number(attemptRows.rows[0]?.incorrect ?? '0')).toBe(0);
    } finally {
      await database.query(
        'DELETE FROM outbox_messages WHERE topic = $1 AND idempotency_key LIKE $2',
        [topic, `${prefix}-%`],
      );
    }
  }, 60_000);
});
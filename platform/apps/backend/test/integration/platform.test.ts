import type { INestApplication } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import request from 'supertest';
import type { Test } from 'supertest';
import { createApp } from '../../src/app.factory';
import { hashLoginIdentifier } from '../../src/modules/identity/credentials';
import { DatabaseService } from '../../src/platform/database/database.service';
import { EnvService } from '../../src/platform/env';
import { UnitOfWork } from '../../src/platform/database/unit-of-work';
import { DomainError } from '../../src/platform/errors/domain-error';
import { buildHandlers } from '../../src/platform/outbox/handlers';
import { OutboxDispatcher } from '../../src/platform/outbox/outbox.dispatcher';
import { OutboxService, type OutboxRecord } from '../../src/platform/outbox/outbox.service';
import { NotificationRecordsService } from '../../src/modules/notifications/notification-records.service';
import { NOTIFICATION_RECORD_REQUESTED_TOPIC, type NotificationRecordType } from '../../src/platform/events/platform-events';
import { configureTestEnv, testDatabaseUrl } from './test-env';
import { DEFAULT_MIGRATIONS_DIR, runMigrations } from '../../src/platform/database/migrator';

configureTestEnv();

const quietLogger = { log: () => undefined, warn: () => undefined, error: () => undefined };

let app: INestApplication;
let database: DatabaseService;
let outbox: OutboxService;
let unitOfWork: UnitOfWork;
let notificationRecords: NotificationRecordsService;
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

async function registerTestMember(prefix: string): Promise<{ token: string; userId: string }> {
  const registration = await request(http).post('/api/v1/identity/register')
    .send({ email: `${prefix}-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
  return { token: registration.body.data.accessToken as string, userId: registration.body.data.user.id as string };
}

async function enqueueNotification(input: {
  recipientUserId: string;
  type: NotificationRecordType;
  actorUserId?: string | null;
  targetId: string;
  dedupeKey: string;
}): Promise<void> {
  await unitOfWork.run({ module: 'system' }, async () => ({
    response: { accepted: true },
    events: [{
      topic: NOTIFICATION_RECORD_REQUESTED_TOPIC,
      payload: {
        recipientUserId: input.recipientUserId,
        type: input.type,
        actorUserId: input.actorUserId ?? null,
        targetId: input.targetId,
        dedupeKey: input.dedupeKey,
      },
      idempotencyKey: `notification-event-${randomUUID()}`,
      headers: { 'fynx-module': 'integration-test' },
    }],
  }));
}

function notificationHandlers() {
  return buildHandlers(app, {}, {
    [NOTIFICATION_RECORD_REQUESTED_TOPIC]: (event) => notificationRecords.consumeOutboxEvent(event),
  });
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
  notificationRecords = app.get(NotificationRecordsService);

  const report = await database.migrate();
  expect(report.applied.length + report.skipped.length).toBeGreaterThanOrEqual(2);
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await database.query('TRUNCATE notifications, notification_event_receipts, outbox_messages, idempotency_keys, processed_events');
});

describe('identity login throttling', () => {
  it('applies a short shared PostgreSQL cooldown without storing raw email identifiers', async () => {
    const email = `login-throttle-${randomUUID()}@example.test`;
    const password = 'correct horse battery';
    const wrongPassword = 'incorrect password';
    const registration = await request(http)
      .post('/api/v1/identity/register')
      .send({ email, password })
      .expect(201);
    const userId = registration.body.data.user.id as string;
    const secret = app.get(EnvService).env.identityRateLimitSecret;
    const identifierHash = hashLoginIdentifier(email, secret);

    try {
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const failed = await request(http)
          .post('/api/v1/identity/login')
          .send({ email, password: wrongPassword })
          .expect(401);
        expect(failed.body.error.code).toBe('UNAUTHENTICATED');
      }

      const stored = await database.query<{
        identifier_hash: string;
        failed_attempts: number;
        blocked_until: Date | string | null;
        expires_at: Date | string;
      }>(
        'SELECT identifier_hash, failed_attempts, blocked_until, expires_at FROM identity_login_attempts WHERE identifier_hash = $1',
        [identifierHash],
      );
      expect(stored.rows).toHaveLength(1);
      expect(stored.rows[0]?.identifier_hash).toMatch(/^[a-f0-9]{64}$/);
      expect(stored.rows[0]?.identifier_hash).not.toContain(email);
      expect(Number(stored.rows[0]?.failed_attempts)).toBe(8);
      const blockedUntil = stored.rows[0]!.blocked_until;
      const expiresAt = stored.rows[0]!.expires_at;
      expect(blockedUntil).not.toBeNull();
      expect(blockedUntil instanceof Date ? blockedUntil.getTime() : Date.parse(blockedUntil as string))
        .toBeGreaterThan(Date.now());
      expect(expiresAt instanceof Date ? expiresAt.getTime() : Date.parse(expiresAt))
        .toBeGreaterThan(Date.now());

      // Throttled and ordinary credential failures use the same outward shape.
      const throttled = await request(http)
        .post('/api/v1/identity/login')
        .send({ email, password })
        .expect(401);
      expect(throttled.body.error.code).toBe('UNAUTHENTICATED');
      expect(throttled.body.error.message).toBe('Email or password is incorrect.');

      // Simulate cooldown expiry without sleeping through the full wait in CI.
      await database.query(
        'UPDATE identity_login_attempts SET blocked_until = now() - interval \'1 second\' WHERE identifier_hash = $1',
        [identifierHash],
      );
      await request(http)
        .post('/api/v1/identity/login')
        .send({ email, password })
        .expect(201);
      const cleared = await database.query(
        'SELECT 1 FROM identity_login_attempts WHERE identifier_hash = $1',
        [identifierHash],
      );
      expect(cleared.rowCount).toBe(0);
    } finally {
      await database.query('DELETE FROM identity_login_attempts WHERE identifier_hash = $1', [identifierHash]);
      await database.query('DELETE FROM identity_audit_events WHERE actor_user_id = $1', [userId]);
      await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
    }
  });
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

  it('keeps operational outbox diagnostics off the HTTP API until privileged sessions exist', async () => {
    const created = await postEcho({ message: 'internal observability' }, 'key-observe-1').expect(201);
    expect(created.body.data.accepted).toBe(true);

    const id = await database.query<{ id: string }>('SELECT id FROM outbox_messages LIMIT 1');
    const messageId = id.rows[0]?.id;
    expect(messageId).toBeDefined();

    const [statsRoute, messageRoute] = await Promise.all([
      request(http).get('/api/v1/system/outbox'),
      request(http).get(`/api/v1/system/outbox/${messageId}`),
    ]);
    expect(statsRoute.status).toBe(404);
    expect(messageRoute.status).toBe(404);

    // Backend-owned services retain access; normal API sessions do not.
    expect(await outbox.stats()).toEqual({ pending: 1, in_flight: 0, delivered: 0, dead: 0 });
    const record = await outbox.findById(messageId!);
    expect(record).toMatchObject({
      topic: 'system.echo.requested',
      payload: { message: 'internal observability' },
    });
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

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 1, failed: 0, retried: 0, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });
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

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1, retried: 1, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });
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

    await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 0, failed: 1, retried: 0, deadLettered: 1, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });
    const row = await database.query<{ status: string; last_error: string }>(
      'SELECT status, last_error FROM outbox_messages',
    );
    expect(row.rows[0]?.status).toBe('dead');
    expect(row.rows[0]?.last_error).toContain('No handler registered');
  });
});

describe('media foundation security', () => {
  it('protects media routes while keeping health, test echo and registration public and diagnostics unavailable', async () => {
    await request(http).post('/api/v1/media/upload-intents').send({ purpose: 'feed_post', contentType: 'image/jpeg', sizeBytes: 1000 }).expect(401);
    await request(http).get('/api/v1/system/outbox').expect(404);
    await request(http).get('/api/v1/health').expect(200);
    await request(http).post('/api/v1/system/echo').set('Idempotency-Key', `public-echo-${randomUUID()}`).send({ message: 'public contract probe' }).expect(201);
    const email = `public-register-${randomUUID()}@example.test`;
    const registration = await request(http).post('/api/v1/identity/register').send({ email, password: 'correct horse battery' }).expect(201);
    await database.query('DELETE FROM identity_users WHERE id = $1', [registration.body.data.user.id]);
  });
  it('requires a SHA-256 digest before checking whether media storage is enabled', async () => {
    const email = `media-integrity-${randomUUID()}@example.test`;
    const registration = await request(http).post('/api/v1/identity/register').send({ email, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string;
    const userId = registration.body.data.user.id as string;
    try {
      const response = await request(http).post('/api/v1/media/upload-intents')
        .set('Authorization', `Bearer ${token}`)
        .send({ purpose: 'feed_post', contentType: 'image/jpeg', sizeBytes: 1000 })
        .expect(422);
      expect(response.body.error.code).toBe('VALIDATION_FAILED');
      expect(await countRows('media_assets')).toBe(0);
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
  it('keeps uploads disabled until one existing provider is verified', async () => {
    const email = `media-owner-${randomUUID()}@example.test`;
    const registration = await request(http).post('/api/v1/identity/register').send({ email, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string;
    const userId = registration.body.data.user.id as string;
    try {
      const response = await request(http).post('/api/v1/media/upload-intents').set('Authorization', `Bearer ${token}`).send({ purpose: 'feed_post', contentType: 'image/jpeg', sizeBytes: 1000, checksumSha256: 'a'.repeat(64) }).expect(503);
      expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
      expect(await countRows('media_assets')).toBe(0);
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
});



describe('notification preferences and consent foundation', () => {
  it('protects preference reads and writes with an identity session', async () => {
    await request(http).get('/api/v1/notification-preferences').expect(401);
    await request(http).patch('/api/v1/notification-preferences')
      .send({ updates: [{ category: 'messages', inApp: false }] }).expect(401);
  });
  it('returns safe defaults and persists user preferences and local quiet hours', async () => {
    const registration = await request(http).post('/api/v1/identity/register')
      .send({ email: `notify-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string, userId = registration.body.data.user.id as string;
    try {
      const defaults = await request(http).get('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`).expect(200);
      expect(defaults.body.data.preferences).toHaveLength(8);
      expect(defaults.body.data.preferences.find((x: { category: string }) => x.category === 'messages')).toMatchObject({ inApp: true, push: false });
      expect(defaults.body.data.preferences.find((x: { category: string }) => x.category === 'security')).toMatchObject({ inApp: true, push: false, locked: true });
      expect(defaults.body.data.pushAvailable).toBe(false);
      const saved = await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ updates: [{ category: 'messages', inApp: false }], quietHours: { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' } }).expect(200);
      expect(saved.body.data.preferences.find((x: { category: string }) => x.category === 'messages')).toMatchObject({ inApp: false, push: false });
      expect(saved.body.data.quietHours).toEqual({ enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' });
      const row = await database.query<{ in_app_enabled: boolean; push_enabled: boolean }>(
        'SELECT in_app_enabled, push_enabled FROM notification_preferences WHERE user_id = $1 AND category = $2', [userId, 'messages']);
      expect(row.rows[0]).toEqual({ in_app_enabled: false, push_enabled: false });
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
  it('blocks attempts to mute security, account or financial categories', async () => {
    const registration = await request(http).post('/api/v1/identity/register')
      .send({ email: `notify-lock-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string, userId = registration.body.data.user.id as string;
    try {
      for (const category of ['security', 'account', 'financial']) {
        const result = await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
          .send({ updates: [{ category, inApp: false }] }).expect(403);
        expect(result.body.error.code).toBe('FORBIDDEN');
      }
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
  it('does not grant push consent or enable push when the existing FCM provider is unconfigured', async () => {
    const registration = await request(http).post('/api/v1/identity/register')
      .send({ email: `notify-disabled-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string, userId = registration.body.data.user.id as string;
    try {
      await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ pushConsent: { action: 'grant', policyVersion: 'push-delivery-consent-v1' } }).expect(503);
      await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ updates: [{ category: 'messages', push: true }] }).expect(503);
      expect((await database.query('SELECT 1 FROM notification_push_consent_events WHERE user_id = $1', [userId])).rowCount).toBe(0);
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
  it('records consent withdrawal and disables previously stored push choices', async () => {
    const registration = await request(http).post('/api/v1/identity/register')
      .send({ email: `notify-withdraw-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string, userId = registration.body.data.user.id as string;
    try {
      await database.query(`INSERT INTO notification_preferences(user_id, category, in_app_enabled, push_enabled)
        VALUES ($1,'messages',true,true),($1,'social',true,true)`, [userId]);
      const result = await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ pushConsent: { action: 'withdraw' } }).expect(200);
      expect(result.body.data.pushConsentGranted).toBe(false);
      const rows = await database.query<{ push_enabled: boolean }>('SELECT push_enabled FROM notification_preferences WHERE user_id = $1', [userId]);
      expect(rows.rows).toHaveLength(2);
      expect(rows.rows.every((row) => !row.push_enabled)).toBe(true);
      const events = await database.query<{ action: string; policy_version: string | null }>(
        'SELECT action, policy_version FROM notification_push_consent_events WHERE user_id = $1', [userId]);
      expect(events.rows).toEqual([{ action: 'withdraw', policy_version: null }]);
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
  it('rejects invalid time zones and caller-supplied user ownership', async () => {
    const registration = await request(http).post('/api/v1/identity/register')
      .send({ email: `notify-invalid-${randomUUID()}@example.test`, password: 'correct horse battery' }).expect(201);
    const token = registration.body.data.accessToken as string, userId = registration.body.data.user.id as string;
    try {
      await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ quietHours: { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Unknown/Zone' } }).expect(422);
      await request(http).patch('/api/v1/notification-preferences').set('Authorization', `Bearer ${token}`)
        .send({ userId: 'another-user', updates: [{ category: 'messages', inApp: false }] }).expect(422);
      expect((await database.query('SELECT 1 FROM notification_quiet_hours')).rowCount).toBe(0);
    } finally { await database.query('DELETE FROM identity_users WHERE id = $1', [userId]); }
  });
});


describe('in-app notification centre foundation', () => {
  it('requires authentication for list, mark-read and mark-all-read', async () => {
    await request(http).get('/api/v1/notifications').expect(401);
    await request(http).post('/api/v1/notifications/read')
      .send({ ids: ['00000000-0000-4000-8000-000000000001'] }).expect(401);
    await request(http).post('/api/v1/notifications/read-all').expect(401);
  });

  it('delivers a server-owned record and enforces recipient isolation and read state', async () => {
    const recipient = await registerTestMember('notification-recipient');
    const other = await registerTestMember('notification-other');
    try {
      await enqueueNotification({
        recipientUserId: recipient.userId,
        type: 'message.received',
        actorUserId: other.userId,
        targetId: 'conversation-123',
        dedupeKey: 'message:message-123:recipient-a',
      });

      const dispatcher = newDispatcher(notificationHandlers());
      await expect(dispatcher.runOnce()).resolves.toMatchObject({ claimed: 1, delivered: 1, failed: 0, retried: 0, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });

      const own = await request(http).get('/api/v1/notifications')
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(own.body.data.unreadCount).toBe(1);
      expect(own.body.data.items).toHaveLength(1);
      expect(own.body.data.items[0]).toMatchObject({
        type: 'message.received',
        actor: { id: other.userId },
        target: { type: 'conversation', id: 'conversation-123' },
        readAt: null,
      });
      expect(own.body.data.items[0]).not.toHaveProperty('body');
      expect(own.body.data.items[0]).not.toHaveProperty('payload');

      const notOwn = await request(http).get('/api/v1/notifications')
        .set('Authorization', `Bearer ${other.token}`).expect(200);
      expect(notOwn.body.data.items).toEqual([]);
      expect(notOwn.body.data.unreadCount).toBe(0);

      const notificationId = own.body.data.items[0].id as string;
      // A different recipient cannot read the record, and receives no ownership signal.
      await request(http).post('/api/v1/notifications/read')
        .set('Authorization', `Bearer ${other.token}`).send({ ids: [notificationId] }).expect(204);
      expect((await database.query('SELECT read_at FROM notifications WHERE id = $1', [notificationId])).rows[0]?.read_at).toBeNull();

      await request(http).post('/api/v1/notifications/read')
        .set('Authorization', `Bearer ${recipient.token}`).send({ ids: [notificationId] }).expect(204);
      const afterRead = await request(http).get('/api/v1/notifications')
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(afterRead.body.data.unreadCount).toBe(0);
      expect(afterRead.body.data.items[0].readAt).not.toBeNull();

      await request(http).post('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${recipient.token}`).expect(204);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = ANY($1::uuid[])', [[recipient.userId, other.userId]]);
    }
  });

  it('suppresses in-app records when the recipient disabled that category before event processing', async () => {
    const recipient = await registerTestMember('notification-muted');
    try {
      await request(http).patch('/api/v1/notification-preferences')
        .set('Authorization', `Bearer ${recipient.token}`)
        .send({ updates: [{ category: 'messages', inApp: false }] }).expect(200);

      await enqueueNotification({
        recipientUserId: recipient.userId,
        type: 'message.received',
        targetId: 'conversation-muted',
        dedupeKey: 'message:message-muted:recipient',
      });
      await expect(newDispatcher(notificationHandlers()).runOnce())
        .resolves.toMatchObject({ claimed: 1, delivered: 1, failed: 0, retried: 0, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });

      const list = await request(http).get('/api/v1/notifications')
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(list.body.data.items).toEqual([]);
      const receipt = await database.query<{ outcome: string }>(
        'SELECT outcome FROM notification_event_receipts',
      );
      expect(receipt.rows).toEqual([{ outcome: 'suppressed' }]);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = $1', [recipient.userId]);
    }
  });

  it('deduplicates repeated domain events and applies stable cursor pagination and read-all', async () => {
    const recipient = await registerTestMember('notification-pagination');
    try {
      await enqueueNotification({
        recipientUserId: recipient.userId, type: 'social.reply',
        targetId: 'post-a', dedupeKey: 'social-reply:actor-a:post-a:recipient',
      });
      await enqueueNotification({
        recipientUserId: recipient.userId, type: 'social.reply',
        targetId: 'post-a', dedupeKey: 'social-reply:actor-a:post-a:recipient',
      });
      await enqueueNotification({
        recipientUserId: recipient.userId, type: 'social.reaction',
        targetId: 'post-b', dedupeKey: 'social-reaction:actor-b:post-b:recipient',
      });
      await expect(newDispatcher(notificationHandlers()).runOnce())
        .resolves.toMatchObject({ claimed: 3, delivered: 3, failed: 0, retried: 0, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0, durationMs: expect.any(Number) });

      const first = await request(http).get('/api/v1/notifications').query({ limit: '1' })
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(first.body.data.items).toHaveLength(1);
      expect(first.body.data.unreadCount).toBe(2);
      expect(typeof first.body.data.nextCursor).toBe('string');

      const second = await request(http).get('/api/v1/notifications')
        .query({ limit: '1', cursor: first.body.data.nextCursor })
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(second.body.data.items).toHaveLength(1);
      expect(second.body.data.nextCursor).toBeNull();
      expect(second.body.data.items[0].id).not.toBe(first.body.data.items[0].id);

      expect(await countRows('notifications')).toBe(2);
      expect(await countRows('notification_event_receipts')).toBe(3);
      await request(http).post('/api/v1/notifications/read-all')
        .set('Authorization', `Bearer ${recipient.token}`).expect(204);
      const readAll = await request(http).get('/api/v1/notifications')
        .set('Authorization', `Bearer ${recipient.token}`).expect(200);
      expect(readAll.body.data.unreadCount).toBe(0);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = $1', [recipient.userId]);
    }
  });

  it('rejects malformed read requests without changing notification state', async () => {
    const recipient = await registerTestMember('notification-read-validation');
    try {
      await request(http).post('/api/v1/notifications/read')
        .set('Authorization', `Bearer ${recipient.token}`).send({ ids: [] }).expect(422);
      await request(http).post('/api/v1/notifications/read')
        .set('Authorization', `Bearer ${recipient.token}`)
        .send({ ids: ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001'] }).expect(422);
      await request(http).post('/api/v1/notifications/read')
        .set('Authorization', `Bearer ${recipient.token}`)
        .send({ ids: ['00000000-0000-4000-8000-000000000001'], userId: recipient.userId }).expect(422);
      expect(await countRows('notifications')).toBe(0);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = $1', [recipient.userId]);
    }
  });
});


describe('internal metrics safety', () => {
  it('keeps the metrics endpoint disabled when METRICS_TOKEN is not configured', async () => {
    await request(http).get('/api/v1/internal/metrics').expect(404);
  });
});


describe('API security defaults', () => {
  it('applies security headers and exact-origin CORS to preflight requests', async () => {
    const allowed = await request(http)
      .options('/api/v1/identity/login')
      .set('Origin', 'http://localhost:8081')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type')
      .expect(204);
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:8081');
    expect(allowed.headers['cache-control']).toBe('no-store');
    expect(allowed.headers['x-content-type-options']).toBe('nosniff');
    expect(allowed.headers['x-frame-options']).toBe('DENY');

    const denied = await request(http)
      .options('/api/v1/identity/login')
      .set('Origin', 'https://untrusted.example')
      .set('Access-Control-Request-Method', 'POST')
      .expect(204);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});

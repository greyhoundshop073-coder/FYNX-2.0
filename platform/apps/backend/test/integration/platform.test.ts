import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import { createApp } from '../../src/app.factory';
import { DatabaseService } from '../../src/platform/database/database.service';
import { UnitOfWork } from '../../src/platform/database/unit-of-work';
import { DomainError } from '../../src/platform/errors/domain-error';
import { buildHandlers } from '../../src/platform/outbox/handlers';
import { OutboxDispatcher } from '../../src/platform/outbox/outbox.dispatcher';
import { OutboxService, type OutboxRecord } from '../../src/platform/outbox/outbox.service';
import { configureTestEnv } from './test-env';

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
  expect(report.applied.length + report.skipped.length).toBeGreaterThanOrEqual(4);
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  await database.query('TRUNCATE media_assets, identity_audit_events, identity_sessions, identity_users, outbox_messages, idempotency_keys, processed_events');
});


describe('identity and server-side sessions', () => {
  const credentials = { email: 'member@example.test', password: 'correct horse battery' };

  it('registers a least-privilege member and never returns the password hash', async () => {
    const response = await request(http)
      .post('/api/v1/identity/register')
      .send({ ...credentials, role: 'admin', permissions: ['*'] })
      .expect(201);

    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.data.user).toMatchObject({
      email: 'member@example.test',
      role: 'member',
    });
    expect(response.body.data.user.id).toBeTruthy();
    expect(response.body.data.accessToken).toMatch(/^[A-Za-z0-9_-]{40,64}$/);
    expect(response.body.data).not.toHaveProperty('passwordHash');

    const stored = await database.query<{ password_hash: string; token_hash: string }>(
      `SELECT u.password_hash, s.token_hash
         FROM identity_users u
         JOIN identity_sessions s ON s.user_id = u.id
        WHERE u.email_normalized = $1`,
      [credentials.email],
    );
    expect(stored.rows).toHaveLength(1);
    expect(stored.rows[0]?.password_hash).not.toBe(credentials.password);
    expect(stored.rows[0]?.password_hash).toMatch(/^scrypt\$/);
    expect(stored.rows[0]?.token_hash).not.toBe(response.body.data.accessToken);
    expect(await countRows('identity_audit_events')).toBe(1);
  });

  it('rejects duplicate registration without creating a second identity', async () => {
    await request(http).post('/api/v1/identity/register').send(credentials).expect(201);
    const duplicate = await request(http)
      .post('/api/v1/identity/register')
      .send({ email: credentials.email.toUpperCase(), password: credentials.password })
      .expect(409);
    expect(duplicate.body.error.code).toBe('CONFLICT');
    expect(await countRows('identity_users')).toBe(1);
    expect(await countRows('identity_sessions')).toBe(1);
  });

  it('logs in, reads the authenticated identity, then revokes that session on logout', async () => {
    await request(http).post('/api/v1/identity/register').send(credentials).expect(201);
    const login = await request(http).post('/api/v1/identity/login').send(credentials).expect(201);
    expect(login.headers['cache-control']).toBe('no-store');
    const token = login.body.data.accessToken as string;
    expect(token).toMatch(/^[A-Za-z0-9_-]{40,64}$/);

    const me = await request(http)
      .get('/api/v1/identity/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(me.headers['cache-control']).toBe('no-store');
    expect(me.body.data.user.email).toBe(credentials.email);
    expect(me.body.data.user.role).toBe('member');

    await request(http)
      .post('/api/v1/identity/logout')
      .set('Authorization', `Bearer ${token}`)
      .expect(201);

    const rejected = await request(http)
      .get('/api/v1/identity/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
    expect(rejected.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('returns one generic authentication failure for unknown accounts and wrong passwords', async () => {
    const unknown = await request(http)
      .post('/api/v1/identity/login')
      .send({ email: 'unknown@example.test', password: credentials.password })
      .expect(401);
    await request(http).post('/api/v1/identity/register').send(credentials).expect(201);
    const wrong = await request(http)
      .post('/api/v1/identity/login')
      .send({ email: credentials.email, password: 'wrong password here' })
      .expect(401);
    expect(unknown.body.error.message).toBe(wrong.body.error.message);
  });

  it('rejects expired sessions even when their token digest exists', async () => {
    const registered = await request(http).post('/api/v1/identity/register').send(credentials).expect(201);
    const token = registered.body.data.accessToken as string;
    const { hashSessionToken } = await import('../../src/modules/identity/credentials');
    await database.query(
      'UPDATE identity_sessions SET created_at = now() - interval \'2 minutes\', expires_at = now() - interval \'1 minute\' WHERE token_hash = $1',
      [hashSessionToken(token)],
    );
    await request(http)
      .get('/api/v1/identity/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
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

  it('exposes outbox observability without leaking internals', async () => {
    const created = await postEcho({ message: 'observable' }, 'key-observe-1').expect(201);
    expect(created.body.data.accepted).toBe(true);

    await request(http).get('/api/v1/system/outbox').expect(401);

    const credentials = { email: 'ops-reader@example.test', password: 'correct horse battery' };
    const registration = await request(http)
      .post('/api/v1/identity/register')
      .send(credentials)
      .expect(201);
    const token = registration.body.data.accessToken as string;

    const stats = await request(http)
      .get('/api/v1/system/outbox')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(stats.body.data.pending).toBe(1);

    const id = await database.query<{ id: string }>('SELECT id FROM outbox_messages LIMIT 1');
    const one = await request(http)
      .get(`/api/v1/system/outbox/${id.rows[0]?.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(one.body.data.topic).toBe('system.echo.requested');
    expect(one.body.data.payload).toEqual({ message: 'observable' });

    await request(http)
      .get('/api/v1/system/outbox/not-a-uuid')
      .set('Authorization', `Bearer ${token}`)
      .expect(422);
    await request(http)
      .get('/api/v1/system/outbox/11111111-1111-4111-8111-111111111111')
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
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
    const failed = await outbox.markFailed(message!.id, 'transient', 5);
    expect(failed?.status).toBe('pending');
    expect(failed?.attempts).toBe(1);
    expect(failed?.lastError).toBe('transient');

    const immediate = await outbox.claimBatch({ workerId: 'worker-b', limit: 5, lockSeconds: 60 });
    expect(immediate).toEqual([]);
  });

  it('dead-letters once the attempt budget is exhausted', async () => {
    await seed(1);
    const [message] = await outbox.claimBatch({ workerId: 'worker-a', limit: 5, lockSeconds: 60 });
    const dead = await outbox.markFailed(message!.id, 'permanent', 1);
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
  });
});

describe('worker delivery', () => {
  it('delivers an outbox event and marks it delivered', async () => {
    await postEcho({ message: 'deliver me' }, 'key-deliver-1').expect(201);
    const dispatcher = newDispatcher(buildHandlers(app));

    await expect(dispatcher.runOnce()).resolves.toEqual({ claimed: 1, delivered: 1, failed: 0 });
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

  it('keeps a failing event retryable and records the cause', async () => {
    await postEcho({ message: 'will fail' }, 'key-failure-1').expect(201);
    const dispatcher = newDispatcher(
      buildHandlers(app, {
        'system.echo.requested': async () => {
          throw new Error('downstream exploded');
        },
      }),
    );

    await expect(dispatcher.runOnce()).resolves.toEqual({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; attempts: number; last_error: string }>(
      'SELECT status, attempts, last_error FROM outbox_messages',
    );
    expect(row.rows[0]).toMatchObject({ status: 'pending', attempts: 1, last_error: 'downstream exploded' });

    await database.query('UPDATE outbox_messages SET available_at = now()');
    await dispatcher.runOnce();
    const retried = await database.query<{ attempts: number }>('SELECT attempts FROM outbox_messages');
    expect(retried.rows[0]?.attempts).toBe(2);
  });

  it('dead-letters a topic that has no consumer', async () => {
    await postEcho({ message: 'orphan' }, 'key-orphan-1').expect(201);
    const dispatcher = newDispatcher(new Map());

    await expect(dispatcher.runOnce()).resolves.toEqual({ claimed: 1, delivered: 0, failed: 1 });
    const row = await database.query<{ status: string; last_error: string }>(
      'SELECT status, last_error FROM outbox_messages',
    );
    expect(row.rows[0]?.status).toBe('dead');
    expect(row.rows[0]?.last_error).toContain('No handler registered');
  });
});

describe('media foundation security', () => {
  it('applies API security headers and exact-origin CORS to preflight requests', async () => {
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

  it('protects media and operational routes by default while keeping health and registration public', async () => {
    await request(http)
      .post('/api/v1/media/upload-intents')
      .send({ purpose: 'feed_post', contentType: 'image/jpeg', sizeBytes: 1000 })
      .expect(401);
    await request(http).get('/api/v1/system/outbox').expect(401);
    await request(http).get('/api/v1/health').expect(200);
    await request(http)
      .post('/api/v1/identity/register')
      .send({ email: 'public-register@example.test', password: 'correct horse battery' })
      .expect(201);
  });

  it('keeps uploads disabled until an existing provider is verified', async () => {
    const credentials = { email: 'media-owner@example.test', password: 'correct horse battery' };
    const registration = await request(http)
      .post('/api/v1/identity/register')
      .send(credentials)
      .expect(201);
    const token = registration.body.data.accessToken as string;

    const response = await request(http)
      .post('/api/v1/media/upload-intents')
      .set('Authorization', `Bearer ${token}`)
      .send({ purpose: 'feed_post', contentType: 'image/jpeg', sizeBytes: 1000 })
      .expect(503);

    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
    expect(await countRows('media_assets')).toBe(0);
  });
});

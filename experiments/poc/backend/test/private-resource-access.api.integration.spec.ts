import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { authorizePrivateSubscription as authorizeExpoPrivate, CommerceApiError, getPrivateResource as getExpoPrivate, revokeViewerAccess as revokeExpoViewer } from '../../mobile/expo/src/api/commerce';
import { PostgresPoolService } from '../src/postgres-pool.service';
import { PrivateResourceAccessService } from '../src/private-resource-access.service';
import { SessionService } from '../src/session.service';

describe('TASK-11 owner-controlled private-resource access revocation', () => {
  let app: INestApplication;
  let baseUrl: string;
  let pool: Pool;

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing TASK-11 tests outside isolated POC PostgreSQL');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 6 });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '0.0.0.0');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 20_000);

  afterAll(async () => {
    if (app) await app.close();
    await pool?.end();
  });

  beforeEach(async () => {
    await pool.query(
      `UPDATE public.fynx_poc_private_resource_grants
       SET revoked_at = NULL, revoked_by = NULL`,
    );
    await pool.query('DELETE FROM public.fynx_poc_resource_access_revocations');
    const tokenHash = (token: string) =>
      createHash('sha256').update(token, 'utf8').digest('hex');
    await pool.query(
      `UPDATE public.fynx_poc_sessions
       SET revoked = false, revoked_at = NULL
       WHERE token_hash = ANY($1::text[])`,
      [[
        tokenHash('demo-token-user-a'),
        tokenHash('demo-token-user-b'),
        tokenHash('demo-token-user-c'),
      ]],
    );
  });

  async function request(
    method: 'GET' | 'POST',
    path: string,
    token?: string,
    body?: Record<string, unknown>,
  ): Promise<Response> {
    const headers: Record<string, string> = {};
    if (token) headers.authorization = `Bearer ${token}`;
    if (body !== undefined) headers['content-type'] = 'application/json';
    return fetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  it('allows USER-A to read USER-B shared data and pass a protected subscription authorization check', async () => {
    const read = await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a');
    expect(read.status).toBe(200);
    await expect(read.json()).resolves.toMatchObject({
      ownerId: 'user-b', resourceId: 'PRIVATE-B', viewerId: 'user-a',
      access: 'GRANTED_VIEWER', synthetic: true,
    });

    const subscription = await request(
      'GET',
      '/poc/users/user-b/private/PRIVATE-B/subscription/authorize',
      'demo-token-user-a',
    );
    expect(subscription.status).toBe(200);
    await expect(subscription.json()).resolves.toMatchObject({
      authorized: true, resourceId: 'PRIVATE-B', viewerId: 'user-a',
      transport: 'authorization-check-only',
    });
  });

  it('runs the Expo TASK-11 private-resource read, authorization-check and owner-revocation client', async () => {
    const shared = await getExpoPrivate(baseUrl, 'demo-token-user-a', 'user-b', 'PRIVATE-B');
    expect(shared).toMatchObject({
      ownerId: 'user-b',
      resourceId: 'PRIVATE-B',
      viewerId: 'user-a',
      access: 'GRANTED_VIEWER',
    });

    const subscription = await authorizeExpoPrivate(baseUrl, 'demo-token-user-a', 'user-b', 'PRIVATE-B');
    expect(subscription).toMatchObject({
      authorized: true,
      transport: 'authorization-check-only',
      viewerId: 'user-a',
    });

    const revoked = await revokeExpoViewer(
      baseUrl,
      'demo-token-user-b',
      'user-b',
      'PRIVATE-B',
      'user-a',
      'expo-task11-client-revoke-0001',
    );
    expect(revoked).toMatchObject({
      revoked: true,
      duplicate: false,
      ownerId: 'user-b',
      granteeId: 'user-a',
    });

    await expect(getExpoPrivate(baseUrl, 'demo-token-user-a', 'user-b', 'PRIVATE-B'))
      .rejects.toMatchObject({ name: 'CommerceApiError', status: 403 });
  });

  it('does not let a viewer or unrelated user revoke the grant or create audit side effects', async () => {
    const path = '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke';
    expect((await request('POST', path, 'demo-token-user-a', {
      idempotencyKey: 'task11-unauthorized-viewer-revoke',
    })).status).toBe(403);
    expect((await request('POST', path, 'demo-token-user-c', {
      idempotencyKey: 'task11-unauthorized-unrelated-revoke',
    })).status).toBe(403);

    const grant = await pool.query(
      `SELECT revoked_at FROM public.fynx_poc_private_resource_grants
       WHERE resource_id = 'PRIVATE-B' AND grantee_id = 'user-a'`,
    );
    expect(grant.rows[0].revoked_at).toBeNull();
    const effects = await pool.query(
      'SELECT count(*)::int AS count FROM public.fynx_poc_resource_access_revocations',
    );
    expect(effects.rows[0].count).toBe(0);
    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a')).status).toBe(200);
  });

  it('commits owner revocation, makes reads/subscription checks fail, and preserves unrelated access', async () => {
    const revokePath = '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke';
    const payload = { idempotencyKey: 'task11-user-b-revokes-user-a-private-b-001' };
    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a')).status).toBe(200);

    const revoked = await request('POST', revokePath, 'demo-token-user-b', payload);
    expect(revoked.status).toBe(201);
    await expect(revoked.json()).resolves.toMatchObject({
      revoked: true, duplicate: false, ownerId: 'user-b',
      resourceId: 'PRIVATE-B', granteeId: 'user-a',
    });

    const replay = await request('POST', revokePath, 'demo-token-user-b', payload);
    expect(replay.status).toBe(201);
    await expect(replay.json()).resolves.toMatchObject({ revoked: true, duplicate: true });

    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a')).status).toBe(403);
    expect((await request(
      'GET', '/poc/users/user-b/private/PRIVATE-B/subscription/authorize', 'demo-token-user-a',
    )).status).toBe(403);

    // The owner, a separate still-granted resource, and the other owner remain isolated.
    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-b')).status).toBe(200);
    expect((await request('GET', '/poc/users/user-a/private/PRIVATE-A', 'demo-token-user-a')).status).toBe(200);
    expect((await request('GET', '/poc/users/user-c/private/PRIVATE-C', 'demo-token-user-a')).status).toBe(200);
    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-c')).status).toBe(403);

    const audit = await pool.query(
      `SELECT count(*)::int AS count
       FROM public.fynx_poc_resource_access_revocations
       WHERE idempotency_key = $1`,
      [payload.idempotencyKey],
    );
    expect(audit.rows[0].count).toBe(1);

    // Reusing the key for a different grant conflicts and rolls back that second attempt.
    const conflict = await request(
      'POST',
      '/poc/users/user-c/private/PRIVATE-C/grants/user-b/revoke',
      'demo-token-user-c',
      payload,
    );
    expect(conflict.status).toBe(409);
    expect((await request('GET', '/poc/users/user-c/private/PRIVATE-C', 'demo-token-user-b')).status).toBe(200);
    const eventCount = await pool.query(
      'SELECT count(*)::int AS count FROM public.fynx_poc_resource_access_revocations',
    );
    expect(eventCount.rows[0].count).toBe(1);
  });

  it('keeps resource revocation durable across a fresh PostgreSQL pool and service initialization', async () => {
    const revoked = await request(
      'POST',
      '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke',
      'demo-token-user-b',
      { idempotencyKey: 'task11-durable-revoke-after-service-restart-001' },
    );
    expect(revoked.status).toBe(201);

    const restartedDatabase = new PostgresPoolService();
    try {
      const restartedSessions = new SessionService(restartedDatabase);
      await restartedSessions.onModuleInit();
      const restartedAccess = new PrivateResourceAccessService(restartedDatabase, restartedSessions);
      await restartedAccess.onModuleInit();
      await expect(
        restartedAccess.getPrivateResource('user-b', 'PRIVATE-B', 'demo-token-user-a'),
      ).rejects.toMatchObject({ status: 403 });
    } finally {
      await restartedDatabase.onModuleDestroy();
    }
  });

  it('serializes an in-flight protected read against a committed grant revocation', async () => {
    const revocation = await pool.connect();
    let readPromise: Promise<Response> | undefined;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_private_resource_grants
         SET revoked_at = now(), revoked_by = 'user-b'
         WHERE resource_id = 'PRIVATE-B' AND owner_id = 'user-b' AND grantee_id = 'user-a'`,
      );

      readPromise = request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a');
      let waitingForGrantLock = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const waiting = await pool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE wait_event_type = 'Lock'
             AND query ILIKE '%FOR SHARE%'
             AND pid <> pg_backend_pid()
           LIMIT 1`,
        );
        if (waiting.rowCount === 1) {
          waitingForGrantLock = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waitingForGrantLock).toBe(true);
      await revocation.query('COMMIT');
      expect((await readPromise).status).toBe(403);
    } finally {
      await revocation.query('ROLLBACK').catch(() => undefined);
      revocation.release();
    }
  });

  it('rejects a private-resource read when session revocation commits before authorization', async () => {
    const revocation = await pool.connect();
    const rawToken = 'demo-token-user-a';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let readPromise: Promise<Response> | undefined;
    let committed = false;

    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions
         SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );

      readPromise = request(
        'GET',
        '/poc/users/user-c/private/PRIVATE-C',
        rawToken,
      );
      let waitingForSessionLock = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const waiting = await pool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE wait_event_type = 'Lock'
             AND query ILIKE '%FOR SHARE%'
             AND query ILIKE '%fynx_poc_sessions%'
             AND pid <> pg_backend_pid()
           LIMIT 1`,
        );
        if (waiting.rowCount === 1) {
          waitingForSessionLock = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waitingForSessionLock).toBe(true);

      await revocation.query('COMMIT');
      committed = true;
      expect((await readPromise).status).toBe(401);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await readPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('does not allow a revoked owner session to revoke a viewer grant', async () => {
    const revocation = await pool.connect();
    const rawToken = 'demo-token-user-b';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    const path = '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke';
    let mutationPromise: Promise<Response> | undefined;
    let committed = false;

    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions
         SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );

      mutationPromise = request('POST', path, rawToken, {
        idempotencyKey: 'task11-revoked-owner-session-must-not-revoke-001',
      });
      let waitingForSessionLock = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const waiting = await pool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE wait_event_type = 'Lock'
             AND query ILIKE '%FOR SHARE%'
             AND query ILIKE '%fynx_poc_sessions%'
             AND pid <> pg_backend_pid()
           LIMIT 1`,
        );
        if (waiting.rowCount === 1) {
          waitingForSessionLock = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waitingForSessionLock).toBe(true);

      await revocation.query('COMMIT');
      committed = true;
      expect((await mutationPromise).status).toBe(401);

      const grant = await pool.query(
        `SELECT revoked_at FROM public.fynx_poc_private_resource_grants
         WHERE resource_id = 'PRIVATE-B'
           AND owner_id = 'user-b'
           AND grantee_id = 'user-a'`,
      );
      expect(grant.rows[0].revoked_at).toBeNull();
      const audit = await pool.query(
        'SELECT count(*)::int AS count FROM public.fynx_poc_resource_access_revocations',
      );
      expect(audit.rows[0].count).toBe(0);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await mutationPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('rejects access again after the viewer session itself is revoked', async () => {
    // A separate still-active grant proves this 401 comes from session revocation.
    expect((await request('GET', '/poc/users/user-c/private/PRIVATE-C', 'demo-token-user-a')).status).toBe(200);
    expect((await request('POST', '/poc/session/revoke', 'demo-token-user-a')).status).toBe(201);
    expect((await request('GET', '/poc/users/user-c/private/PRIVATE-C', 'demo-token-user-a')).status).toBe(401);
    expect((await request(
      'GET', '/poc/users/user-c/private/PRIVATE-C/subscription/authorize', 'demo-token-user-a',
    )).status).toBe(401);
  });

  it('rejects missing and oversized idempotency keys without mutating the grant', async () => {
    const path = '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke';
    expect((await request('POST', path, 'demo-token-user-b', {})).status).toBe(400);
    expect((await request('POST', path, 'demo-token-user-b', {
      idempotencyKey: 'x'.repeat(129),
    })).status).toBe(400);

    const grant = await pool.query(
      `SELECT revoked_at FROM public.fynx_poc_private_resource_grants
       WHERE resource_id = 'PRIVATE-B' AND grantee_id = 'user-a'`,
    );
    expect(grant.rows[0].revoked_at).toBeNull();
    const events = await pool.query(
      'SELECT count(*)::int AS count FROM public.fynx_poc_resource_access_revocations',
    );
    expect(events.rows[0].count).toBe(0);
  });
 
  it('serializes concurrent revocation retries with one durable audit effect', async () => {
    const path = '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke';
    const payload = { idempotencyKey: 'task11-concurrent-same-key-revoke-001' };
    const responses = await Promise.all([
      request('POST', path, 'demo-token-user-b', payload),
      request('POST', path, 'demo-token-user-b', payload),
    ]);
    expect(responses.map((response) => response.status)).toEqual([201, 201]);

    const results = await Promise.all(responses.map((response) => response.json() as Promise<{
      revoked: boolean;
      duplicate: boolean;
    }>));
    expect(results.filter((result) => !result.duplicate)).toHaveLength(1);
    expect(results.filter((result) => result.duplicate)).toHaveLength(1);
    expect(results.every((result) => result.revoked)).toBe(true);

    const state = await pool.query(
      `SELECT
        (SELECT count(*)::int FROM public.fynx_poc_resource_access_revocations
         WHERE idempotency_key = $1) AS audit_rows,
        (SELECT count(*)::int FROM public.fynx_poc_private_resource_grants
         WHERE resource_id = 'PRIVATE-B' AND grantee_id = 'user-a'
           AND revoked_at IS NOT NULL) AS revoked_grants`,
      [payload.idempotencyKey],
    );
    expect(state.rows[0]).toMatchObject({ audit_rows: 1, revoked_grants: 1 });
    expect((await request('GET', '/poc/users/user-b/private/PRIVATE-B', 'demo-token-user-a')).status).toBe(403);
  });

});

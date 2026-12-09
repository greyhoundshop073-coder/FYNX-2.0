import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { getOwnProfile as getExpoOwnProfile, ProfileApiError, updateOwnProfile as updateExpoOwnProfile } from '../../mobile/expo/src/api/profile';

describe('TASK-03 authenticated own-profile API', () => {
  let app: INestApplication | undefined;
  let pool: Pool;
  let baseUrl: string;
  const previousProfileSchema = process.env.POC_PROFILE_SCHEMA;
  const schema = `fynx_profile_api_${process.pid}_${Date.now()}`;
  const table = `"${schema}"."fynx_poc_profiles"`;
  const tokenHash = (token: string) => createHash('sha256').update(token, 'utf8').digest('hex');

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing TASK-03 integration tests outside isolated POC PostgreSQL');
    }
    process.env.POC_PROFILE_SCHEMA = schema;
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 6 });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;

    // Synthetic trigger used only by this disposable integration-test schema
    // to prove that a database write failure is not reported as success.
    await pool.query(`
      CREATE OR REPLACE FUNCTION "${schema}".reject_profile_failure_fixture()
      RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.bio = '__SIMULATE_SERVER_FAILURE__' THEN
          RAISE EXCEPTION 'synthetic profile persistence failure';
        END IF;
        RETURN NEW;
      END;
      $$;
    `);
    await pool.query(`
      CREATE TRIGGER reject_profile_failure_fixture
      BEFORE UPDATE ON ${table}
      FOR EACH ROW EXECUTE FUNCTION "${schema}".reject_profile_failure_fixture()
    `);
  }, 25_000);

  afterAll(async () => {
    if (app) await app.close();
    if (pool) {
      await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
      await pool.end();
    }
    if (previousProfileSchema === undefined) delete process.env.POC_PROFILE_SCHEMA;
    else process.env.POC_PROFILE_SCHEMA = previousProfileSchema;
  });

  beforeEach(async () => {
    await pool.query(
      `UPDATE public.fynx_poc_sessions
       SET revoked = false, revoked_at = NULL
       WHERE token_hash = ANY($1::text[])`,
      [[tokenHash('demo-token-user-a'), tokenHash('demo-token-user-b')]],
    );
    await pool.query(
      `UPDATE ${table}
       SET bio = CASE user_id
         WHEN 'user-a' THEN 'Synthetic USER-A profile'
         WHEN 'user-b' THEN 'Synthetic USER-B profile'
         ELSE bio END,
       updated_at = now()
       WHERE user_id IN ('user-a', 'user-b')`,
    );
  });

  async function request(
    method: 'GET' | 'PATCH',
    path = '/poc/profile/me',
    token?: string,
    body?: unknown,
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

  async function patch(bio: unknown, token = 'demo-token-user-a') {
    return request('PATCH', '/poc/profile/me', token, { bio });
  }

  it('reads only the authenticated user profile and persists it across a fresh GET', async () => {
    const initial = await request('GET', '/poc/profile/me', 'demo-token-user-a');
    expect(initial.status).toBe(200);
    await expect(initial.json()).resolves.toMatchObject({
      userId: 'user-a',
      bio: 'Synthetic USER-A profile',
      synthetic: true,
    });

    const saved = await patch('A harmless updated synthetic bio');
    expect(saved.status).toBe(200);
    await expect(saved.json()).resolves.toMatchObject({
      userId: 'user-a',
      bio: 'A harmless updated synthetic bio',
      synthetic: true,
    });

    const returned = await request('GET', '/poc/profile/me', 'demo-token-user-a');
    expect(returned.status).toBe(200);
    await expect(returned.json()).resolves.toMatchObject({
      userId: 'user-a',
      bio: 'A harmless updated synthetic bio',
    });
  });

  it('runs the Expo TASK-03 API client against authenticated NestJS and PostgreSQL', async () => {
    const initial = await getExpoOwnProfile(baseUrl, 'demo-token-user-a');
    expect(initial).toMatchObject({
      userId: 'user-a',
      bio: 'Synthetic USER-A profile',
      synthetic: true,
    });

    const saved = await updateExpoOwnProfile(
      baseUrl,
      'demo-token-user-a',
      'Updated through the Expo API client',
    );
    expect(saved).toMatchObject({
      userId: 'user-a',
      bio: 'Updated through the Expo API client',
      synthetic: true,
    });

    const fresh = await getExpoOwnProfile(baseUrl, 'demo-token-user-a');
    expect(fresh.bio).toBe('Updated through the Expo API client');
    expect(Date.parse(fresh.updatedAt)).not.toBeNaN();
  });

  it('surfaces expired mobile bearer sessions as a typed API error', async () => {
    await expect(getExpoOwnProfile(baseUrl, 'demo-token-expired')).rejects.toMatchObject({
      name: 'ProfileApiError',
      status: 401,
    });
  });

  it('derives ownership from the bearer session and rejects client-supplied owner IDs', async () => {
    const userB = await request('GET', '/poc/profile/me', 'demo-token-user-b');
    expect(userB.status).toBe(200);
    await expect(userB.json()).resolves.toMatchObject({ userId: 'user-b', bio: 'Synthetic USER-B profile' });

    const attemptedOwnerOverride = await request(
      'PATCH', '/poc/profile/me', 'demo-token-user-b',
      { bio: 'attempted cross-user edit', userId: 'user-a' },
    );
    expect(attemptedOwnerOverride.status).toBe(400);
    await expect(attemptedOwnerOverride.json()).resolves.toMatchObject({
      error: { code: 'bad_request', fieldErrors: { bio: expect.any(String) } },
    });

    const ownerA = await request('GET', '/poc/profile/me', 'demo-token-user-a');
    await expect(ownerA.json()).resolves.toMatchObject({ userId: 'user-a', bio: 'Synthetic USER-A profile' });
  });

  it('rejects missing, malformed, non-text and oversized bio with field-specific errors', async () => {
    for (const body of [{}, { bio: 42 }, { bio: null }, { bio: 'x'.repeat(501) }, { bio: String.fromCharCode(0) }]) {
      const response = await request('PATCH', '/poc/profile/me', 'demo-token-user-a', body);
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toMatchObject({
        error: { code: 'bad_request', fieldErrors: { bio: expect.any(String) } },
      });
    }
  });

  it('measures the bio limit in Unicode code points', async () => {
    const atLimit = await patch('😀'.repeat(500));
    expect(atLimit.status).toBe(200);
    await expect(atLimit.json()).resolves.toMatchObject({ bio: '😀'.repeat(500) });

    const overLimit = await patch('😀'.repeat(501));
    expect(overLimit.status).toBe(400);
    await expect(overLimit.json()).resolves.toMatchObject({
      error: { code: 'bad_request', fieldErrors: { bio: expect.any(String) } },
    });
  });

  it('treats SQL-like and HTML-like input as inert text and stores it without query injection', async () => {
    const bio = `<script>alert('x')</script> ' OR 1=1 --`;
    const response = await patch(bio);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ userId: 'user-a', bio });

    const stored = await pool.query(`SELECT bio FROM ${table} WHERE user_id = $1`, ['user-a']);
    expect(stored.rows[0].bio).toBe(bio);
    const other = await pool.query(`SELECT bio FROM ${table} WHERE user_id = $1`, ['user-b']);
    expect(other.rows[0].bio).toBe('Synthetic USER-B profile');
  });

  it('rejects missing, expired and revoked sessions', async () => {
    expect((await request('GET', '/poc/profile/me')).status).toBe(401);
    expect((await request('GET', '/poc/profile/me', 'demo-token-expired')).status).toBe(401);

    await pool.query(
      `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
       WHERE token_hash = $1`,
      [tokenHash('demo-token-user-a')],
    );
    expect((await request('PATCH', '/poc/profile/me', 'demo-token-user-a', { bio: 'blocked' })).status).toBe(401);
  });

  it('serializes concurrent updates and returns committed server state', async () => {
    const [first, second] = await Promise.all([
      patch('Concurrent bio update A'),
      patch('Concurrent bio update B'),
    ]);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);

    const current = await request('GET', '/poc/profile/me', 'demo-token-user-a');
    const profile = await current.json() as { bio: string; updatedAt: string };
    expect(['Concurrent bio update A', 'Concurrent bio update B']).toContain(profile.bio);
    expect(Number.isNaN(Date.parse(profile.updatedAt))).toBe(false);
  });

  it('does not report success when PostgreSQL rejects a profile write', async () => {
    const response = await patch('__SIMULATE_SERVER_FAILURE__');
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: {
        code: 'service_unavailable',
        message: 'Profile service is temporarily unavailable. Please retry.',
        requestId: expect.any(String),
      },
    });

    const current = await request('GET', '/poc/profile/me', 'demo-token-user-a');
    await expect(current.json()).resolves.toMatchObject({
      userId: 'user-a',
      bio: 'Synthetic USER-A profile',
    });
  });
});

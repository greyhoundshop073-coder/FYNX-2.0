import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { listActingIdentities as listExpoIdentities, readOwnerSetting as readExpoOwnerSetting, selectPersonalIdentity as selectExpoPersonal, selectShopIdentity as selectExpoShop } from '../../mobile/expo/src/api/commerce';

describe('TASK-08 server-authoritative acting identity and shop roles', () => {
  let app: INestApplication;
  let baseUrl: string;
  let pool: Pool;

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing acting identity tests outside isolated POC PostgreSQL');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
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
      `UPDATE public.fynx_poc_shop_memberships
       SET active = true,
           role = CASE user_id WHEN 'user-a' THEN 'OWNER' ELSE 'CATALOG_EDITOR' END,
           membership_version = 1,
           updated_at = now()
       WHERE shop_id = 'SHOP-A' AND user_id IN ('user-a', 'staff-a')`,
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

  beforeEach(async () => {
    // Session revocation is reset between cases; role state has its own reset above.
    for (const token of ['demo-token-user-a', 'demo-token-staff-a']) {
      const hash = createHash('sha256').update(token, 'utf8').digest('hex');
      await pool.query(
        `UPDATE public.fynx_poc_sessions SET revoked = false, revoked_at = NULL WHERE token_hash = $1`,
        [hash],
      );
    }
  });

  it('lists personal and authorized shop identities without trusting client roles', async () => {
    const response = await request('GET', '/poc/acting-identities', 'demo-token-user-a');
    expect(response.status).toBe(200);
    const result = await response.json() as { identities: Array<Record<string, unknown>> };
    expect(result.identities).toEqual([
      { type: 'personal', id: 'user-a' },
      { type: 'shop', id: 'SHOP-A', role: 'OWNER', membershipVersion: 1 },
    ]);

    const selected = await request('POST', '/poc/acting-identity', 'demo-token-user-a', {
      type: 'shop',
      shopId: 'SHOP-A',
      role: 'OWNER',
      actorId: 'user-b',
    });
    expect(selected.status).toBe(201);
    await expect(selected.json()).resolves.toMatchObject({
      identity: { type: 'shop', id: 'SHOP-A' },
      actorId: 'user-a',
      role: 'OWNER',
      capabilities: expect.arrayContaining(['PAYOUT_SETTINGS']),
      membershipVersion: 1,
    });
  });

  it('runs the Expo TASK-08 identity list, shop selection and owner-setting client against PostgreSQL', async () => {
    const listed = await listExpoIdentities(baseUrl, 'demo-token-user-a');
    expect(listed.identities).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: 'personal', id: 'user-a' }),
      expect.objectContaining({ type: 'shop', id: 'SHOP-A', role: 'OWNER' }),
    ]));

    const selected = await selectExpoShop(baseUrl, 'demo-token-user-a', 'SHOP-A');
    expect(selected).toMatchObject({
      identity: { type: 'shop', id: 'SHOP-A' },
      actorId: 'user-a',
      role: 'OWNER',
      synthetic: true,
    });

    const setting = await readExpoOwnerSetting(baseUrl, 'demo-token-user-a', 'SHOP-A', 'PAYOUT_SETTINGS');
    expect(setting).toMatchObject({
      shopId: 'SHOP-A',
      settingKey: 'PAYOUT_SETTINGS',
      value: { mode: 'synthetic-test-only' },
    });

    const personal = await selectExpoPersonal(baseUrl, 'demo-token-user-a');
    expect(personal).toMatchObject({ identity: { type: 'personal', id: 'user-a' }, actorId: 'user-a' });
  });

  it('supports switching back to the personal identity', async () => {
    const response = await request('POST', '/poc/acting-identity', 'demo-token-user-a', {
      type: 'personal',
    });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      identity: { type: 'personal', id: 'user-a' },
      actorId: 'user-a',
      synthetic: true,
    });
  });

  it('allows the shop owner to read owner-only settings', async () => {
    const response = await request(
      'GET',
      '/poc/shops/SHOP-A/settings/PAYOUT_SETTINGS',
      'demo-token-user-a',
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      shopId: 'SHOP-A',
      settingKey: 'PAYOUT_SETTINGS',
      value: { mode: 'synthetic-test-only' },
      membershipVersion: 1,
      synthetic: true,
    });
  });

  it('denies STAFF-A access to owner-only settings even when the client claims owner role', async () => {
    const selected = await request('POST', '/poc/acting-identity', 'demo-token-staff-a', {
      type: 'shop',
      shopId: 'SHOP-A',
      role: 'OWNER',
      actorId: 'user-a',
    });
    expect(selected.status).toBe(201);
    await expect(selected.json()).resolves.toMatchObject({
      identity: { type: 'shop', id: 'SHOP-A' },
      actorId: 'staff-a',
      role: 'CATALOG_EDITOR',
      capabilities: ['CATALOG_MANAGE'],
      membershipVersion: 1,
    });

    const context = await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-staff-a');
    expect(context.status).toBe(200);
    await expect(context.json()).resolves.toMatchObject({
      actorId: 'staff-a',
      role: 'CATALOG_EDITOR',
      capabilities: ['CATALOG_MANAGE'],
      membershipVersion: 1,
    });

    const denied = await request(
      'GET',
      '/poc/shops/SHOP-A/settings/PAYOUT_SETTINGS',
      'demo-token-staff-a',
    );
    expect(denied.status).toBe(403);
    expect(await denied.json()).toMatchObject({
      error: {
        code: 'forbidden',
        message: 'Owner permission is required for this shop setting',
      },
    });
  });

  it('denies users without shop membership and does not leak shop context', async () => {
    expect((await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-user-b')).status).toBe(403);
    expect((await request(
      'POST',
      '/poc/acting-identity',
      'demo-token-user-b',
      { type: 'shop', shopId: 'SHOP-A' },
    )).status).toBe(403);
  });

  it('re-checks role changes and revocation, exposing a version for cache invalidation', async () => {
    const before = await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-staff-a');
    expect(before.status).toBe(200);
    const beforeContext = await before.json() as { membershipVersion: number };
    expect(beforeContext.membershipVersion).toBe(1);

    await pool.query(
      `UPDATE public.fynx_poc_shop_memberships
       SET role = 'SUPPORT', membership_version = membership_version + 1, updated_at = now()
       WHERE shop_id = 'SHOP-A' AND user_id = 'staff-a'`,
    );
    const changedRole = await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-staff-a');
    expect(changedRole.status).toBe(200);
    await expect(changedRole.json()).resolves.toMatchObject({
      role: 'SUPPORT',
      capabilities: ['CUSTOMER_SUPPORT'],
      membershipVersion: 2,
    });

    await pool.query(
      `UPDATE public.fynx_poc_shop_memberships
       SET active = false, membership_version = membership_version + 1, updated_at = now()
       WHERE shop_id = 'SHOP-A' AND user_id = 'staff-a'`,
    );

    expect((await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-staff-a')).status).toBe(403);
    expect((await request(
      'GET',
      '/poc/shops/SHOP-A/settings/PAYOUT_SETTINGS',
      'demo-token-staff-a',
    )).status).toBe(403);

    const owner = await request('GET', '/poc/shops/SHOP-A/context', 'demo-token-user-a');
    expect(owner.status).toBe(200);
    await expect(owner.json()).resolves.toMatchObject({
      role: 'OWNER',
      membershipVersion: 1,
    });
  });

  it('rejects a shop-context read when session revocation commits before transactional authorization', async () => {
    const revocation = await pool.connect();
    const rawToken = 'demo-token-user-a';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let contextPromise: Promise<Response> | undefined;
    let committed = false;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );
      contextPromise = request('GET', '/poc/shops/SHOP-A/context', rawToken);
      let waiting = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const result = await pool.query(
          `SELECT 1 FROM pg_stat_activity WHERE wait_event_type = 'Lock'
           AND query ILIKE '%FOR SHARE%' AND query ILIKE '%fynx_poc_sessions%'
           AND pid <> pg_backend_pid() LIMIT 1`,
        );
        if (result.rowCount === 1) { waiting = true; break; }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waiting).toBe(true);
      await revocation.query('COMMIT');
      committed = true;
      expect((await contextPromise).status).toBe(401);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await contextPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('serializes personal identity selection against concurrent session revocation', async () => {
    const revocation = await pool.connect();
    const rawToken = 'demo-token-user-a';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let selectionPromise: Promise<Response> | undefined;
    let committed = false;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );
      selectionPromise = request('POST', '/poc/acting-identity', rawToken, { type: 'personal' });
      let waiting = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const result = await pool.query(
          `SELECT 1 FROM pg_stat_activity WHERE wait_event_type = 'Lock'
           AND query ILIKE '%FOR SHARE%' AND query ILIKE '%fynx_poc_sessions%'
           AND pid <> pg_backend_pid() LIMIT 1`,
        );
        if (result.rowCount === 1) { waiting = true; break; }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waiting).toBe(true);
      await revocation.query('COMMIT');
      committed = true;
      expect((await selectionPromise).status).toBe(401);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await selectionPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('rejects malformed identity selection requests', async () => {
    expect((await request('POST', '/poc/acting-identity', 'demo-token-user-a', {
      type: 'shop',
    })).status).toBe(400);
    expect((await request('POST', '/poc/acting-identity', 'demo-token-user-a', {
      type: 'unknown',
    })).status).toBe(400);
    expect((await request('POST', '/poc/acting-identity', 'demo-token-user-a', {
      type: 'personal',
      shopId: 'SHOP-A',
    })).status).toBe(400);
  });
});

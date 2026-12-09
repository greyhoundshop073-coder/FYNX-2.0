import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { CommerceApiError, getMarketplaceListing as getExpoListing, reserveInventory as reserveExpoInventory, releaseInventory as releaseExpoInventory } from '../../mobile/expo/src/api/commerce';

describe('TASK-09 canonical marketplace catalogue API', () => {
  let app: INestApplication | undefined;
  let pool: Pool;
  let baseUrl: string;
  const schema = `fynx_marketplace_api_${process.pid}_${Date.now()}`;
  const table = (name: string) => `"${schema}"."${name}"`;

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing marketplace integration tests outside isolated POC PostgreSQL');
    }
    process.env.POC_MARKETPLACE_SCHEMA = schema;
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    await pool.query(`CREATE SCHEMA "${schema}"`);
    await pool.query(
      `CREATE TABLE ${table('listings')} (
        product_id text PRIMARY KEY,
        seller_shop_id text NOT NULL,
        title text NOT NULL,
        description text NOT NULL,
        category text NOT NULL,
        status text NOT NULL CHECK (status IN ('ACTIVE', 'UNLISTED', 'DELETED')),
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await pool.query(
      `CREATE TABLE ${table('listing_variants')} (
        variant_id text PRIMARY KEY,
        product_id text NOT NULL REFERENCES ${table('listings')}(product_id) ON DELETE CASCADE,
        label text NOT NULL,
        sku text NOT NULL,
        price_minor bigint NOT NULL CHECK (price_minor > 0),
        currency char(3) NOT NULL,
        available_stock integer NOT NULL CHECK (available_stock >= 0)
      )`,
    );
    await pool.query(
      `CREATE TABLE ${table('inventory_reservations')} (
        reservation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        buyer_id text NOT NULL,
        idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 8 AND 128),
        request_fingerprint char(64) NOT NULL,
        product_id text NOT NULL REFERENCES ${table('listings')}(product_id),
        variant_id text NOT NULL REFERENCES ${table('listing_variants')}(variant_id),
        quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 10),
        status text NOT NULL CHECK (status IN ('RESERVED', 'RELEASED', 'EXPIRED')),
        expires_at timestamptz NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        released_at timestamptz,
        UNIQUE (buyer_id, idempotency_key)
      )`,
    );
    await pool.query(
      `INSERT INTO ${table('listings')}
       (product_id, seller_shop_id, title, description, category, status, created_at)
       VALUES
         ('PRODUCT-A', 'SHOP-A', 'Synthetic blue jacket', 'Synthetic blue jacket listing', 'fashion', 'ACTIVE', '2026-12-01T00:00:00Z'),
         ('PRODUCT-B', 'SHOP-A', 'Synthetic cotton shirt', 'Synthetic cotton shirt listing', 'fashion', 'ACTIVE', '2026-12-02T00:00:00Z'),
         ('PRODUCT-C', 'SHOP-B', 'Synthetic imported lamp', 'Synthetic imported lamp listing', 'international', 'ACTIVE', '2026-12-03T00:00:00Z'),
         ('PRODUCT-HIDDEN', 'SHOP-A', 'Unlisted synthetic item', 'Not available to buyers', 'fashion', 'UNLISTED', '2026-12-04T00:00:00Z')`,
    );
    await pool.query(
      `INSERT INTO ${table('listing_variants')}
       (variant_id, product_id, label, sku, price_minor, currency, available_stock)
       VALUES
         ('VARIANT-A-BLUE', 'PRODUCT-A', 'Blue', 'SKU-A-BLUE', 150000, 'NGN', 2),
         ('VARIANT-A-LAST', 'PRODUCT-A', 'Limited edition', 'SKU-A-LAST', 180000, 'NGN', 1),
         ('VARIANT-B-ONE', 'PRODUCT-B', 'Standard', 'SKU-B-ONE', 90000, 'NGN', 5),
         ('VARIANT-B-HUGE', 'PRODUCT-B', 'High value', 'SKU-B-HUGE', 9007199254740993, 'NGN', 1),
         ('VARIANT-C-USD', 'PRODUCT-C', 'Standard', 'SKU-C-USD', 5000, 'USD', 3)`,
    );

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '0.0.0.0');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 20_000);

  afterAll(async () => {
    if (app) await app.close();
    if (pool) {
      await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
      await pool.end();
    }
    delete process.env.POC_MARKETPLACE_SCHEMA;
  });

  beforeEach(async () => {
    // Each case starts from the canonical catalogue state; reservation and
    // stock mutations in one test must never leak into another.
    await pool.query(`TRUNCATE ${table('inventory_reservations')}`);
    await pool.query(
      `UPDATE ${table('listing_variants')}
       SET available_stock = CASE variant_id
         WHEN 'VARIANT-A-BLUE' THEN 2
         WHEN 'VARIANT-A-LAST' THEN 1
         ELSE available_stock
       END
       WHERE variant_id IN ('VARIANT-A-BLUE', 'VARIANT-A-LAST')`,
    );

    // Each listing request starts with active synthetic buyer sessions.
    for (const token of ['demo-token-user-a', 'demo-token-user-b']) {
      const hash = createHash('sha256').update(token, 'utf8').digest('hex');
      await pool.query(
        `UPDATE public.fynx_poc_sessions SET revoked = false, revoked_at = NULL WHERE token_hash = $1`,
        [hash],
      );
    }
  });

  async function get(path: string, token = 'demo-token-user-a'): Promise<Response> {
    return fetch(`${baseUrl}${path}`, { headers: { authorization: `Bearer ${token}` } });
  }

  async function reserve(
    productId: string,
    variantId: string,
    quantity: number,
    idempotencyKey: string,
    token = 'demo-token-user-a',
  ): Promise<Response> {
    return fetch(`${baseUrl}/poc/marketplace/reservations`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        'idempotency-key': idempotencyKey,
      },
      body: JSON.stringify({ productId, variantId, quantity }),
    });
  }

  async function release(reservationId: string, token = 'demo-token-user-a'): Promise<Response> {
    return fetch(`${baseUrl}/poc/marketplace/reservations/${reservationId}/release`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
    });
  }

  it('returns one canonical PRODUCT-A with authoritative variants and stock', async () => {
    const response = await get('/poc/marketplace/listings?q=blue&category=fashion');
    expect(response.status).toBe(200);
    const result = await response.json() as {
      items: Array<{ productId: string; sellerShopId: string; variants: Array<{ variantId: string; availableStock: number }> }>;
      total: number;
      filters: { query: string; category: string };
    };
    expect(result.total).toBe(1);
    expect(result.filters).toEqual({ query: 'blue', category: 'fashion' });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].productId).toBe('PRODUCT-A');
    expect(result.items[0].sellerShopId).toBe('SHOP-A');
    expect(result.items[0].variants).toEqual([
      expect.objectContaining({ variantId: 'VARIANT-A-BLUE', availableStock: 2 }),
      expect.objectContaining({ variantId: 'VARIANT-A-LAST', availableStock: 1 }),
    ]);
  });

  it('runs the Expo TASK-09 canonical product detail client against the marketplace API', async () => {
    const product = await getExpoListing(baseUrl, 'demo-token-user-a', 'PRODUCT-A');
    expect(product).toMatchObject({
      productId: 'PRODUCT-A',
      sellerShopId: 'SHOP-A',
      title: 'Synthetic blue jacket',
      synthetic: true,
    });
    expect(product.variants).toEqual(expect.arrayContaining([
      expect.objectContaining({ variantId: 'VARIANT-A-BLUE', availableStock: 2, currency: 'NGN' }),
      expect.objectContaining({ variantId: 'VARIANT-A-LAST', availableStock: 1, currency: 'NGN' }),
    ]));

    const reservation = await reserveExpoInventory(
      baseUrl,
      'demo-token-user-b',
      'expo-marketplace-reservation-01',
      { productId: 'PRODUCT-A', variantId: 'VARIANT-A-BLUE', quantity: 1 },
    );
    expect(reservation).toMatchObject({
      productId: 'PRODUCT-A',
      variantId: 'VARIANT-A-BLUE',
      status: 'RESERVED',
      availableStock: 1,
      duplicate: false,
    });
    const replay = await reserveExpoInventory(
      baseUrl,
      'demo-token-user-b',
      'expo-marketplace-reservation-01',
      { productId: 'PRODUCT-A', variantId: 'VARIANT-A-BLUE', quantity: 1 },
    );
    expect(replay).toMatchObject({ reservationId: reservation.reservationId, duplicate: true });

    const released = await releaseExpoInventory(
      baseUrl,
      'demo-token-user-b',
      String(reservation.reservationId),
    );
    expect(released).toMatchObject({
      reservationId: reservation.reservationId,
      status: 'RELEASED',
      availableStock: 2,
      duplicate: false,
    });

    await expect(getExpoListing(baseUrl, 'demo-token-expired', 'PRODUCT-A'))
      .rejects.toMatchObject({ name: 'CommerceApiError', status: 401 });
  });

  it('reserves one unit once under 40 concurrent attempts, replays idempotently, and releases stock once', async () => {
    await pool.query(`TRUNCATE ${table('inventory_reservations')}`);
    await pool.query(
      `UPDATE ${table('listing_variants')} SET available_stock = 1 WHERE variant_id = 'VARIANT-A-LAST'`,
    );

    const sellerAttempt = await reserve(
      'PRODUCT-A',
      'VARIANT-A-LAST',
      1,
      'inventory-seller-attempt',
      'demo-token-user-a',
    );
    expect(sellerAttempt.status).toBe(403);

    const attempts = await Promise.all(
      Array.from({ length: 40 }, async (_, index) => {
        const idempotencyKey = `inventory-concurrent-${String(index).padStart(2, '0')}`;
        const response = await reserve(
          'PRODUCT-A',
          'VARIANT-A-LAST',
          1,
          idempotencyKey,
          'demo-token-user-b',
        );
        return { status: response.status, body: await response.json() as Record<string, unknown>, idempotencyKey };
      }),
    );

    const created = attempts.filter((attempt) => attempt.status === 201);
    const rejected = attempts.filter((attempt) => attempt.status === 409);
    expect(created).toHaveLength(1);
    expect(rejected).toHaveLength(39);
    expect(attempts.every((attempt) => attempt.status === 201 || attempt.status === 409)).toBe(true);

    const reservation = created[0].body;
    expect(reservation).toMatchObject({
      productId: 'PRODUCT-A',
      variantId: 'VARIANT-A-LAST',
      quantity: 1,
      status: 'RESERVED',
      availableStock: 0,
      duplicate: false,
      synthetic: true,
    });
    const reservationId = String(reservation.reservationId);
    const winningKey = created[0].idempotencyKey;
    const replay = await reserve(
      'PRODUCT-A',
      'VARIANT-A-LAST',
      1,
      winningKey,
      'demo-token-user-b',
    );
    expect(replay.status).toBe(201);
    await expect(replay.json()).resolves.toMatchObject({
      reservationId,
      status: 'RESERVED',
      availableStock: 0,
      duplicate: true,
    });

    const mismatch = await reserve(
      'PRODUCT-A',
      'VARIANT-A-LAST',
      2,
      winningKey,
      'demo-token-user-b',
    );
    expect(mismatch.status).toBe(409);
    const stockBeforeRelease = await pool.query(
      `SELECT available_stock FROM ${table('listing_variants')} WHERE variant_id = 'VARIANT-A-LAST'`,
    );
    expect(stockBeforeRelease.rows[0].available_stock).toBe(0);

    const sellerRelease = await release(reservationId, 'demo-token-user-a');
    expect(sellerRelease.status).toBe(403);

    const released = await release(reservationId, 'demo-token-user-b');
    expect(released.status).toBe(201);
    await expect(released.json()).resolves.toMatchObject({
      reservationId,
      status: 'RELEASED',
      availableStock: 1,
      duplicate: false,
    });

    const repeatedRelease = await release(reservationId, 'demo-token-user-b');
    expect(repeatedRelease.status).toBe(201);
    await expect(repeatedRelease.json()).resolves.toMatchObject({
      reservationId,
      status: 'RELEASED',
      availableStock: 1,
      duplicate: true,
    });

    const insufficient = await reserve('PRODUCT-A', 'VARIANT-A-LAST', 2, 'inventory-insufficient-01', 'demo-token-user-b');
    expect(insufficient.status).toBe(409);
    const stockAfterRollback = await pool.query(
      `SELECT available_stock FROM ${table('listing_variants')} WHERE variant_id = 'VARIANT-A-LAST'`,
    );
    expect(stockAfterRollback.rows[0].available_stock).toBe(1);
  });

  it('expires a stock hold exactly once on the next reservation attempt', async () => {
    await pool.query(`TRUNCATE ${table('inventory_reservations')}`);
    await pool.query(`UPDATE ${table('listing_variants')} SET available_stock = 2 WHERE variant_id = 'VARIANT-A-BLUE'`);
    const created = await reserve('PRODUCT-A', 'VARIANT-A-BLUE', 1, 'inventory-expiry-01', 'demo-token-user-b');
    expect(created.status).toBe(201);
    const body = await created.json() as { reservationId: string };
    await pool.query(
      `UPDATE ${table('inventory_reservations')}
       SET expires_at = now() - interval '1 second'
       WHERE reservation_id = $1`,
      [body.reservationId],
    );

    // The next reservation attempt for the same variant reclaims the expired hold.
    const next = await reserve('PRODUCT-A', 'VARIANT-A-BLUE', 1, 'inventory-expiry-02', 'demo-token-user-b');
    expect(next.status).toBe(201);
    await expect(next.json()).resolves.toMatchObject({ status: 'RESERVED', availableStock: 1 });

    const states = await pool.query(
      `SELECT status FROM ${table('inventory_reservations')}
       WHERE reservation_id = $1`,
      [body.reservationId],
    );
    expect(states.rows[0].status).toBe('EXPIRED');
  });

  it('supports deterministic price sorting and pagination without duplicating variant cards', async () => {
    const first = await get('/poc/marketplace/listings?sort=price_asc&category=fashion&limit=1&offset=0');
    const firstPage = await first.json() as { items: Array<{ productId: string; variants: unknown[] }>; total: number };
    expect(first.status).toBe(200);
    expect(firstPage.total).toBe(2);
    expect(firstPage.items).toHaveLength(1);
    expect(firstPage.items[0].productId).toBe('PRODUCT-B');

    const second = await get('/poc/marketplace/listings?sort=price_asc&category=fashion&limit=1&offset=1');
    const secondPage = await second.json() as { items: Array<{ productId: string; variants: unknown[] }> };
    expect(second.status).toBe(200);
    expect(secondPage.items).toHaveLength(1);
    expect(secondPage.items[0].productId).toBe('PRODUCT-A');
  });

  it('rejects price sorting when the filtered catalogue mixes currencies', async () => {
    const newest = await get('/poc/marketplace/listings?sort=newest');
    expect(newest.status).toBe(200);
    await expect(newest.json()).resolves.toMatchObject({ total: 3 });

    const mixedAscending = await get('/poc/marketplace/listings?sort=price_asc');
    expect(mixedAscending.status).toBe(400);
    await expect(mixedAscending.json()).resolves.toMatchObject({
      error: {
        code: 'bad_request',
        message:
          'Price sorting requires a single currency in the filtered results; narrow the search or sort by newest',
      },
    });

    const mixedDescending = await get('/poc/marketplace/listings?sort=price_desc');
    expect(mixedDescending.status).toBe(400);

    const singleCurrency = await get('/poc/marketplace/listings?sort=price_asc&category=fashion');
    expect(singleCurrency.status).toBe(200);
    await expect(singleCurrency.json()).resolves.toMatchObject({ total: 2 });
  });

  it('returns canonical product detail and excludes unlisted products', async () => {
    const detail = await get('/poc/marketplace/listings/PRODUCT-A', 'demo-token-user-b');
    expect(detail.status).toBe(200);
    await expect(detail.json()).resolves.toMatchObject({
      productId: 'PRODUCT-A',
      sellerShopId: 'SHOP-A',
      title: 'Synthetic blue jacket',
      variants: expect.arrayContaining([
        expect.objectContaining({ variantId: 'VARIANT-A-BLUE', priceMinor: '150000', currency: 'NGN', availableStock: 2 }),
        expect.objectContaining({ variantId: 'VARIANT-A-LAST', priceMinor: '180000', availableStock: 1 }),
      ]),
      synthetic: true,
    });
    expect((await get('/poc/marketplace/listings/PRODUCT-HIDDEN')).status).toBe(404);
    expect((await get('/poc/marketplace/listings/PRODUCT-MISSING')).status).toBe(404);

    const highValue = await get('/poc/marketplace/listings/PRODUCT-B');
    expect(highValue.status).toBe(200);
    const highValueListing = await highValue.json() as {
      variants: Array<{ variantId: string; priceMinor: string }>;
    };
    expect(highValueListing.variants).toEqual(expect.arrayContaining([
      expect.objectContaining({ variantId: 'VARIANT-B-HUGE', priceMinor: '9007199254740993' }),
    ]));

    const highValueSearch = await get('/poc/marketplace/listings?sort=newest&category=fashion');
    expect(highValueSearch.status).toBe(200);
    const highValueSearchBody = await highValueSearch.json() as {
      items: Array<{ productId: string; variants: Array<{ variantId: string; priceMinor: string }> }>;
    };
    const searchedVariant = highValueSearchBody.items
      .flatMap((item) => item.variants)
      .find((variant) => variant.variantId === 'VARIANT-B-HUGE');
    expect(searchedVariant?.priceMinor).toBe('9007199254740993');
  });

  it('rejects catalogue detail when session revocation commits before transactional authorization', async () => {
    const revocation = await pool.connect();
    const rawToken = 'demo-token-user-b';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let listingPromise: Promise<Response> | undefined;
    let committed = false;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );
      listingPromise = get('/poc/marketplace/listings/PRODUCT-A', rawToken);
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
      expect((await listingPromise).status).toBe(401);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await listingPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('rejects unsupported sort values and invalid pagination bounds', async () => {
    expect((await get('/poc/marketplace/listings?sort=popularity')).status).toBe(400);
    expect((await get('/poc/marketplace/listings?limit=51')).status).toBe(400);
    expect((await get('/poc/marketplace/listings?offset=-1')).status).toBe(400);
  });
});

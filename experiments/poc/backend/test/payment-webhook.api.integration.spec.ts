import { createHash, createHmac } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { resolveWebhookMaxSkewSeconds } from '../src/invariants';

describe('DEC-025 synthetic payment webhook signature and idempotency', () => {
  let app: INestApplication;
  let baseUrl: string;
  let pool: Pool;
  let previousPocMode: string | undefined;
  let previousWebhookSecret: string | undefined;
  const secret = 'fynx-integration-test-webhook-secret-32-bytes-minimum';

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      throw new Error('Refusing payment webhook integration tests without the isolated POC PostgreSQL database');
    }
    previousPocMode = process.env.POC_MODE;
    previousWebhookSecret = process.env.POC_WEBHOOK_SECRET;
    process.env.POC_MODE = 'true';
    process.env.POC_WEBHOOK_SECRET = secret;
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ rawBody: true });
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = 'http://127.0.0.1:' + address.port;
  }, 20_000);

  afterAll(async () => {
    if (app) await app.close();
    await pool?.end();
    if (previousPocMode === undefined) delete process.env.POC_MODE;
    else process.env.POC_MODE = previousPocMode;
    if (previousWebhookSecret === undefined) delete process.env.POC_WEBHOOK_SECRET;
    else process.env.POC_WEBHOOK_SECRET = previousWebhookSecret;
  });

  beforeEach(async () => {
    await pool.query(`DELETE FROM public.fynx_poc_payment_webhook_events
      WHERE event_id LIKE 'webhook-test-%'`);
    await pool.query(`DELETE FROM public.fynx_poc_payment_webhook_reference_state
      WHERE reference LIKE 'POC-ORDER-%'`);
    await pool.query(`DELETE FROM public.fynx_poc_payment_webhook_rejections
      WHERE event_id LIKE 'webhook-test-%'`);
  });

  type SignedDelivery = { timestamp: string; signature: string };

  const nowSeconds = () => Math.floor(Date.now() / 1000);

  /** Signs `${timestamp}.${rawBody}`, which is what the server verifies. */
  function sign(rawBody: string, timestampSeconds = nowSeconds()): SignedDelivery {
    const timestamp = String(timestampSeconds);
    return {
      timestamp,
      signature:
        'sha256=' +
        createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex'),
    };
  }

  async function post(
    rawBody: string,
    delivery?: SignedDelivery | { signature: string; timestamp?: string },
  ): Promise<Response> {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (delivery) {
      headers['x-fynx-poc-signature'] = delivery.signature;
      const timestamp = 'timestamp' in delivery ? delivery.timestamp : undefined;
      if (timestamp) headers['x-fynx-poc-timestamp'] = timestamp;
    }
    return fetch(baseUrl + '/poc/webhooks/payment', {
      method: 'POST',
      headers,
      body: rawBody,
    });
  }

  const validEvent = (id: string, amountMinor = 125000) => JSON.stringify({
    id,
    type: 'payment.succeeded',
    reference: 'POC-ORDER-001',
    amountMinor,
    currency: 'NGN',
  });

  it('accepts a valid raw-body HMAC and stores only the event hash, not the payload or secret', async () => {
    const body = validEvent('webhook-test-valid');
    const response = await post(body, sign(body));
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      accepted: true,
      duplicate: false,
      eventId: 'webhook-test-valid',
      eventType: 'payment.succeeded',
      synthetic: true,
    });
    const stored = await pool.query(
      `SELECT event_id, event_type, payload_hash
       FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-valid'],
    );
    expect(stored.rowCount).toBe(1);
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(body).digest('hex'));
    expect(stored.rows[0]).not.toHaveProperty('raw_body');
    expect(stored.rows[0]).not.toHaveProperty('secret');
  });

  it('rejects missing or invalid signatures without creating an event receipt', async () => {
    const body = validEvent('webhook-test-invalid-signature');
    expect((await post(body)).status).toBe(401);
    expect((await post(body, { signature: 'sha256=' + '0'.repeat(64), timestamp: String(nowSeconds()) })).status).toBe(401);
    const stored = await pool.query(
      `SELECT count(*)::int AS count FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-invalid-signature'],
    );
    expect(stored.rows[0].count).toBe(0);
  });

  it('accepts an exact duplicate once and rejects a conflicting replay with the same event ID', async () => {
    const body = validEvent('webhook-test-replay');
    const first = await post(body, sign(body));
    expect(first.status).toBe(201);
    const duplicate = await post(body, sign(body));
    expect(duplicate.status).toBe(201);
    await expect(duplicate.json()).resolves.toMatchObject({
      accepted: true,
      duplicate: true,
      eventId: 'webhook-test-replay',
    });
    const changed = validEvent('webhook-test-replay', 125001);
    expect((await post(changed, sign(changed))).status).toBe(409);
    const stored = await pool.query(
      `SELECT count(*)::int AS count, min(payload_hash) AS payload_hash
       FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-replay'],
    );
    expect(stored.rows[0].count).toBe(1);
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(body).digest('hex'));
  });

  it('serializes concurrent identical deliveries into one receipt and idempotent duplicates', async () => {
    const body = validEvent('webhook-test-concurrent-identical');
    const responses = await Promise.all(
      Array.from({ length: 8 }, () => post(body, sign(body))),
    );

    expect(responses.map((response) => response.status)).toEqual(Array(8).fill(201));
    const results = await Promise.all(responses.map((response) => response.json()));
    expect(results.filter((result) => result.duplicate === false)).toHaveLength(1);
    expect(results.filter((result) => result.duplicate === true)).toHaveLength(7);

    const stored = await pool.query(
      `SELECT count(*)::int AS count, min(payload_hash) AS payload_hash
       FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-concurrent-identical'],
    );
    expect(stored.rows[0].count).toBe(1);
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(body).digest('hex'));
  }, 20_000);

  it('rejects concurrent conflicting payloads without overwriting the winning receipt', async () => {
    const bodies = [validEvent('webhook-test-concurrent-conflict', 125000), validEvent('webhook-test-concurrent-conflict', 125001)];
    const responses = await Promise.all(bodies.map((body) => post(body, sign(body))));

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
    const acceptedIndex = responses.findIndex((response) => response.status === 201);
    expect(acceptedIndex).toBeGreaterThanOrEqual(0);
    const accepted = await responses[acceptedIndex].json();
    expect(accepted).toMatchObject({
      accepted: true,
      duplicate: false,
      eventId: 'webhook-test-concurrent-conflict',
      synthetic: true,
    });

    const stored = await pool.query(
      `SELECT count(*)::int AS count, min(event_type) AS event_type, min(payload_hash) AS payload_hash
       FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-concurrent-conflict'],
    );
    expect(stored.rows[0].count).toBe(1);
    expect(stored.rows[0].event_type).toBe('payment.succeeded');
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(bodies[acceptedIndex]).digest('hex'));
  }, 20_000);

  it('rejects malformed JSON and unsafe monetary values even when correctly signed', async () => {
    const malformed = '{"id":';
    expect((await post(malformed, sign(malformed))).status).toBe(400);
    const unsafe = JSON.stringify({
      id: 'webhook-test-unsafe-amount',
      type: 'payment.succeeded',
      reference: 'POC-ORDER-001',
      amountMinor: Number.MAX_SAFE_INTEGER + 1,
      currency: 'NGN',
    });
    expect((await post(unsafe, sign(unsafe))).status).toBe(400);
  });

  it('records the verified signed timestamp and marks applied events', async () => {
    const body = validEvent('webhook-test-signed-at');
    const delivery = sign(body);
    expect((await post(body, delivery)).status).toBe(201);
    const stored = await pool.query(
      `SELECT signed_at_ms, applied FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-signed-at'],
    );
    expect(stored.rowCount).toBe(1);
    expect(Number(stored.rows[0].signed_at_ms)).toBe(Number(delivery.timestamp) * 1000);
    expect(stored.rows[0].applied).toBe(true);
  });

  it('rejects an expired signed timestamp without touching receipt or ordering state', async () => {
    const body = validEvent('webhook-test-expired');
    const response = await post(body, sign(body, nowSeconds() - 3_600));
    expect(response.status).toBe(401);

    const receipts = await pool.query(
      `SELECT count(*)::int AS count FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-expired'],
    );
    expect(receipts.rows[0].count).toBe(0);
    const ordering = await pool.query(
      `SELECT count(*)::int AS count FROM public.fynx_poc_payment_webhook_reference_state
       WHERE last_event_id = $1`,
      ['webhook-test-expired'],
    );
    expect(ordering.rows[0].count).toBe(0);

    const audit = await pool.query(
      `SELECT reason, clock_skew_ms FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-expired'],
    );
    expect(audit.rowCount).toBe(1);
    expect(audit.rows[0].reason).toBe('timestamp_expired');
    expect(Number(audit.rows[0].clock_skew_ms)).toBeGreaterThan(300_000);
  });

  it('rejects a timestamp too far in the future', async () => {
    const body = validEvent('webhook-test-future');
    expect((await post(body, sign(body, nowSeconds() + 3_600))).status).toBe(401);
    const audit = await pool.query(
      `SELECT reason FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-future'],
    );
    expect(audit.rows[0].reason).toBe('timestamp_future');
    const receipts = await pool.query(
      `SELECT count(*)::int AS count FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-future'],
    );
    expect(receipts.rows[0].count).toBe(0);
  });

  it('rejects a valid body signature when the signed timestamp header is missing', async () => {
    const body = validEvent('webhook-test-no-timestamp');
    const { signature } = sign(body);
    expect((await post(body, { signature })).status).toBe(401);
    const audit = await pool.query(
      `SELECT reason FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-no-timestamp'],
    );
    expect(audit.rows[0].reason).toBe('timestamp_missing');
  });

  it('rejects a signature computed over the body alone (timestamp downgrade)', async () => {
    const body = validEvent('webhook-test-downgrade');
    const downgraded = 'sha256=' + createHmac('sha256', secret).update(body, 'utf8').digest('hex');
    expect((await post(body, { signature: downgraded, timestamp: String(nowSeconds()) })).status).toBe(401);
    const audit = await pool.query(
      `SELECT reason FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-downgrade'],
    );
    expect(audit.rows[0].reason).toBe('signature_invalid');
  });

  it('rejects a replay of an accepted event once its signed timestamp has expired', async () => {
    const body = validEvent('webhook-test-stale-replay');
    const accepted = sign(body);
    expect((await post(body, accepted)).status).toBe(201);

    const replay = await post(body, sign(body, Number(accepted.timestamp) - 3_600));
    expect(replay.status).toBe(401);

    const stored = await pool.query(
      `SELECT count(*)::int AS count, min(payload_hash) AS payload_hash
       FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-stale-replay'],
    );
    expect(stored.rows[0].count).toBe(1);
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(body).digest('hex'));
    const audit = await pool.query(
      `SELECT reason FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-stale-replay'],
    );
    expect(audit.rows[0].reason).toBe('timestamp_expired');
  });

  it('audits a conflicting payload without overwriting the accepted receipt', async () => {
    const body = validEvent('webhook-test-conflict-audit');
    expect((await post(body, sign(body))).status).toBe(201);
    const conflicting = validEvent('webhook-test-conflict-audit', 999);
    expect((await post(conflicting, sign(conflicting))).status).toBe(409);

    const audit = await pool.query(
      `SELECT reason, payload_hash FROM public.fynx_poc_payment_webhook_rejections
       WHERE event_id = $1 ORDER BY id DESC LIMIT 1`,
      ['webhook-test-conflict-audit'],
    );
    expect(audit.rows[0].reason).toBe('payload_conflict');
    expect(audit.rows[0].payload_hash).toBe(createHash('sha256').update(conflicting).digest('hex'));
    const stored = await pool.query(
      `SELECT payload_hash FROM public.fynx_poc_payment_webhook_events WHERE event_id = $1`,
      ['webhook-test-conflict-audit'],
    );
    expect(stored.rows[0].payload_hash).toBe(createHash('sha256').update(body).digest('hex'));
  });

  it('bounds the accepted clock skew configuration', () => {
    expect(resolveWebhookMaxSkewSeconds({})).toBe(300);
    expect(resolveWebhookMaxSkewSeconds({ POC_WEBHOOK_MAX_SKEW_SECONDS: '60' })).toBe(60);
    expect(() => resolveWebhookMaxSkewSeconds({ POC_WEBHOOK_MAX_SKEW_SECONDS: '5' })).toThrow();
    expect(() => resolveWebhookMaxSkewSeconds({ POC_WEBHOOK_MAX_SKEW_SECONDS: '86400' })).toThrow();
    expect(() => resolveWebhookMaxSkewSeconds({ POC_WEBHOOK_MAX_SKEW_SECONDS: 'abc' })).toThrow();
  });
});

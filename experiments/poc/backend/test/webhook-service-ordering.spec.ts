import { createHash, createHmac } from 'node:crypto';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { PaymentWebhookService } from '../src/payment-webhook.service';
import { PostgresPoolService } from '../src/postgres-pool.service';

/**
 * FYNX-P0-005 regression: webhook delivery ordering through the real service
 * path (receipt insert -> per-reference advisory lock -> state read ->
 * ordering decision -> state upsert), exercised against a scripted client so
 * it runs without a database.
 */

const SECRET = 'fynx-poc-webhook-secret-for-tests-32b';

type QueryLog = Array<{ sql: string; params?: unknown[] }>;

function sign(
  body: string,
  timestampSeconds = Math.floor(Date.now() / 1000),
): { signature: string; timestamp: string } {
  const timestamp = String(timestampSeconds);
  const signature = `sha256=${createHmac('sha256', SECRET)
    .update(`${timestamp}.`)
    .update(Buffer.from(body))
    .digest('hex')}`;
  return { signature, timestamp };
}

/**
 * Signed delivery against the current contract: the HMAC covers
 * `<timestamp>.<body>` and the signed timestamp is checked for skew, so both
 * parts have to travel with the request.
 */
function deliver(service: PaymentWebhookService, body: string) {
  const { signature, timestamp } = sign(body);
  return service.receive(Buffer.from(body), signature, timestamp);
}

function makeClient(options: {
  log: QueryLog;
  receiptInserted?: boolean;
  existingEvent?: { event_type: string; payload_hash: string };
  state?: { last_sequence: string | null; last_event_id: string | null } | null;
}) {
  return {
    release: () => undefined,
    query: async (sql: string, params?: unknown[]) => {
      const text = String(sql).replace(/\s+/g, ' ').trim();
      options.log.push({ sql: text, params });
      if (/^(BEGIN|COMMIT|ROLLBACK)/i.test(text)) return { rows: [], rowCount: null };
      if (/INSERT INTO public\.fynx_poc_payment_webhook_events/.test(text)) {
        const inserted = options.receiptInserted ?? true;
        return { rows: inserted ? [{ event_id: 'x' }] : [], rowCount: inserted ? 1 : 0 };
      }
      if (/SELECT event_type, payload_hash/.test(text)) {
        return options.existingEvent
          ? { rows: [options.existingEvent], rowCount: 1 }
          : { rows: [], rowCount: 0 };
      }
      if (/pg_advisory_xact_lock/.test(text)) return { rows: [{}], rowCount: 1 };
      if (/FROM public\.fynx_poc_payment_webhook_reference_state/.test(text)) {
        return options.state
          ? { rows: [options.state], rowCount: 1 }
          : { rows: [], rowCount: 0 };
      }
      if (/INSERT INTO public\.fynx_poc_payment_webhook_reference_state/.test(text)) {
        return { rows: [], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
  };
}

function build(options: Parameters<typeof makeClient>[0]) {
  const client = makeClient(options);
  const database = {
    pool: { connect: async () => client, query: async () => ({ rows: [], rowCount: 0 }) },
  } as unknown as PostgresPoolService;
  return new PaymentWebhookService(database);
}

const stateUpserts = (log: QueryLog) =>
  log.filter((entry) => /INSERT INTO public\.fynx_poc_payment_webhook_reference_state/.test(entry.sql));

describe('payment webhook ordering and idempotency', () => {
  const originalEnv = { ...process.env };

  beforeAll(() => {
    process.env.POC_MODE = 'true';
    process.env.DATABASE_URL = 'postgres://poc@127.0.0.1:55432/fynx_poc';
    process.env.POC_WEBHOOK_SECRET = SECRET;
  });

  afterAll(() => {
    process.env = { ...originalEnv };
  });

  it('applies a newer sequence and records it for the reference', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-2',
      type: 'payment.succeeded',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
      sequence: 2,
    });
    const service = build({ log, state: { last_sequence: '1', last_event_id: 'evt-1' } });

    const result = await deliver(service, body);

    expect(result.applied).toBe(true);
    expect(result.stale).toBe(false);
    expect(result.duplicate).toBe(false);
    const upsert = stateUpserts(log);
    expect(upsert).toHaveLength(1);
    expect(upsert[0].params?.[1]).toBe('2');
    expect(upsert[0].params?.[2]).toBe('evt-2');
  });

  it('does not apply an out-of-order older event and keeps the newer state', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-late',
      type: 'payment.failed',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
      sequence: 3,
    });
    const service = build({ log, state: { last_sequence: '9', last_event_id: 'evt-9' } });

    const result = await deliver(service, body);

    expect(result.applied).toBe(false);
    expect(result.stale).toBe(true);
    expect(result.duplicate).toBe(false);
    expect(stateUpserts(log)).toHaveLength(0);
    // The receipt is still committed so a replay is deduplicated by event ID.
    expect(log.some((entry) => /^COMMIT/.test(entry.sql))).toBe(true);
  });

  it('serializes deliveries for the same reference with an advisory lock', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-1',
      type: 'payment.succeeded',
      reference: 'ref-lock',
      amountMinor: 500,
      currency: 'EUR',
      sequence: 1,
    });
    const service = build({ log });

    await deliver(service, body);

    const lock = log.find((entry) => /pg_advisory_xact_lock/.test(entry.sql));
    expect(lock).toBeDefined();
    expect(lock!.params?.[0]).toBe('ref-lock');
  });

  it('keeps arrival order authoritative when no sequence is supplied', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-noseq',
      type: 'payment.succeeded',
      reference: 'ref-2',
      amountMinor: 900,
      currency: 'USD',
    });
    const service = build({ log, state: { last_sequence: '4', last_event_id: 'evt-4' } });

    const result = await deliver(service, body);

    expect(result.applied).toBe(true);
    expect(result.sequence).toBeNull();
    const upsert = stateUpserts(log);
    expect(upsert).toHaveLength(1);
    // The stored sequence is not invented; only the latest event is recorded.
    expect(upsert[0].params?.[1]).toBe('4');
    expect(upsert[0].params?.[2]).toBe('evt-noseq');
  });

  it('treats an exact replay as a duplicate without re-evaluating ordering', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-1',
      type: 'payment.succeeded',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
      sequence: 1,
    });
    const service = build({
      log,
      receiptInserted: false,
      existingEvent: {
        event_type: 'payment.succeeded',
        payload_hash: createHash('sha256').update(Buffer.from(body)).digest('hex'),
      },
    });

    const result = await deliver(service, body);

    expect(result.duplicate).toBe(true);
    expect(result.applied).toBe(false);
    expect(log.some((entry) => /pg_advisory_xact_lock/.test(entry.sql))).toBe(false);
    expect(stateUpserts(log)).toHaveLength(0);
  });

  it('rejects a replayed event ID that carries different data', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-1',
      type: 'payment.succeeded',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
      sequence: 1,
    });
    const service = build({
      log,
      receiptInserted: false,
      existingEvent: { event_type: 'payment.refunded', payload_hash: 'f'.repeat(64) },
    });

    await expect(deliver(service, body)).rejects.toBeInstanceOf(ConflictException);
    expect(log.some((entry) => /^ROLLBACK/.test(entry.sql))).toBe(true);
  });

  it('rejects an unsigned or tampered delivery before touching the database', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-1',
      type: 'payment.succeeded',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
    });
    const service = build({ log });

    await expect(service.receive(Buffer.from(body), undefined)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(log).toHaveLength(0);
  });

  it('rejects a non-integer sequence instead of guessing an order', async () => {
    const log: QueryLog = [];
    const body = JSON.stringify({
      id: 'evt-1',
      type: 'payment.succeeded',
      reference: 'ref-1',
      amountMinor: 1250,
      currency: 'USD',
      sequence: 1.5,
    });
    const service = build({ log });

    await expect(deliver(service, body)).rejects.toThrow(
      /sequence must be a non-negative safe integer/,
    );
    expect(log).toHaveLength(0);
  });
});

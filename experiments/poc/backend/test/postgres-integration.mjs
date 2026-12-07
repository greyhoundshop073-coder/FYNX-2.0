import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Pool } from 'pg';

if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
  throw new Error('Refusing PostgreSQL integration tests: set POC_MODE=true and DATABASE_URL for the disposable POC database');
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20 });
const schema = `fynx_poc_${process.pid}_${Date.now()}`;
const q = (table) => `"${schema}"."${table}"`;

async function reserveOnce(idempotencyKey, sku) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO ${q('reservations')} (idempotency_key, sku)
       VALUES ($1, $2)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING idempotency_key`,
      [idempotencyKey, sku],
    );
    if (inserted.rowCount === 0) {
      const existing = await client.query(
        `SELECT sku FROM ${q('reservations')} WHERE idempotency_key = $1`,
        [idempotencyKey],
      );
      if (existing.rowCount !== 1) {
        throw new Error('idempotent reservation record was not found after conflict');
      }
      if (existing.rows[0].sku !== sku) {
        throw new Error('idempotency key was already used for a different SKU');
      }
      await client.query('COMMIT');
      return 'duplicate';
    }

    const updated = await client.query(
      `UPDATE ${q('inventory')}
       SET available = available - 1
       WHERE sku = $1 AND available >= 1
       RETURNING available`,
      [sku],
    );
    if (updated.rowCount === 0) {
      await client.query('ROLLBACK');
      return 'unavailable';
    }
    // Audit evidence commits atomically with the inventory reservation.
    await client.query(
      `INSERT INTO ${q('reservation_audit')} (idempotency_key, sku, available_after)
       VALUES ($1, $2, $3)`,
      [idempotencyKey, sku, updated.rows[0].available],
    );
    await client.query('COMMIT');
    return 'reserved';
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function applyEventOnce(key, payload) {
  const payloadHash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const receipt = await client.query(
      `INSERT INTO ${q('event_receipts')} (event_key, payload_hash)
       VALUES ($1, $2)
       ON CONFLICT (event_key) DO NOTHING
       RETURNING event_key`,
      [key, payloadHash],
    );
    if (receipt.rowCount === 0) {
      const existing = await client.query(
        `SELECT payload_hash FROM ${q('event_receipts')} WHERE event_key = $1`,
        [key],
      );
      if (existing.rowCount !== 1) throw new Error('event receipt was not found after idempotency conflict');
      if (existing.rows[0].payload_hash !== payloadHash) {
        throw new Error('event idempotency key was already used with a different payload');
      }
    }
    if (receipt.rowCount === 1) {
      await client.query(`UPDATE ${q('effect_counter')} SET effect_count = effect_count + 1 WHERE id = 1`);
    }
    await client.query('COMMIT');
    return receipt.rowCount === 1 ? 'applied' : 'duplicate';
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await pool.query(`CREATE SCHEMA "${schema}"`);
    await pool.query(`CREATE TABLE ${q('inventory')} (
      sku text PRIMARY KEY,
      available integer NOT NULL CHECK (available >= 0)
    )`);
    await pool.query(`CREATE TABLE ${q('reservations')} (
      idempotency_key text PRIMARY KEY,
      sku text NOT NULL REFERENCES ${q('inventory')}(sku)
    )`);
    await pool.query(`CREATE TABLE ${q('reservation_audit')} (
      idempotency_key text PRIMARY KEY REFERENCES ${q('reservations')}(idempotency_key),
      sku text NOT NULL REFERENCES ${q('inventory')}(sku),
      available_after integer NOT NULL CHECK (available_after >= 0),
      recorded_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE ${q('event_receipts')} (event_key text PRIMARY KEY, payload_hash text NOT NULL)`);
    await pool.query(`CREATE TABLE ${q('effect_counter')} (id integer PRIMARY KEY CHECK (id = 1), effect_count integer NOT NULL CHECK (effect_count >= 0))`);
    await pool.query(`INSERT INTO ${q('inventory')} (sku, available) VALUES ('final-unit', 1), ('out-of-stock', 0)`);
    await pool.query(`INSERT INTO ${q('effect_counter')} (id, effect_count) VALUES (1, 0)`);

    const inventoryAttempts = await Promise.all(
      Array.from({ length: 40 }, (_, index) => reserveOnce(`reserve-${index}`, 'final-unit')),
    );
    assert.equal(inventoryAttempts.filter((value) => value === 'reserved').length, 1, 'exactly one concurrent buyer can reserve the final unit');
    assert.equal(inventoryAttempts.filter((value) => value === 'unavailable').length, 39, 'all competing buyers must see unavailable');
    const winnerKey = `reserve-${inventoryAttempts.indexOf('reserved')}`;
    assert.equal(await reserveOnce(winnerKey, 'final-unit'), 'duplicate', 'replaying the winning idempotency key must not reserve twice');
    const stock = await pool.query(`SELECT available FROM ${q('inventory')} WHERE sku = 'final-unit'`);
    assert.equal(stock.rows[0].available, 0);
    const reservationCount = await pool.query(`SELECT count(*)::int AS count FROM ${q('reservations')}`);
    assert.equal(reservationCount.rows[0].count, 1);
    const audit = await pool.query(
      `SELECT a.idempotency_key, a.sku, a.available_after, r.idempotency_key AS reservation_key
       FROM ${q('reservation_audit')} a
       JOIN ${q('reservations')} r USING (idempotency_key)`,
    );
    assert.equal(audit.rowCount, 1, 'the committed reservation must have exactly one audit row');
    assert.deepEqual(audit.rows[0], {
      idempotency_key: winnerKey,
      sku: 'final-unit',
      available_after: 0,
      reservation_key: winnerKey,
    });
    assert.equal(
      (await pool.query(`SELECT count(*)::int AS count FROM ${q('reservation_audit')} WHERE idempotency_key = $1`, [winnerKey])).rows[0].count,
      1,
      'duplicate replay must not create another audit row',
    );
    process.stdout.write('PASS PostgreSQL transactional inventory: 40 concurrent attempts, exactly one reservation, duplicate replay suppressed\n');

    await pool.query(`INSERT INTO ${q('inventory')} (sku, available) VALUES ('other-sku', 5)`);
    await assert.rejects(
      reserveOnce(winnerKey, 'other-sku'),
      /different SKU/,
      'reusing a reservation idempotency key for a different SKU must be rejected',
    );
    const otherStock = await pool.query(`SELECT available FROM ${q('inventory')} WHERE sku = 'other-sku'`);
    assert.equal(otherStock.rows[0].available, 5, 'conflicting replay must not reserve inventory from another SKU');
    process.stdout.write('PASS PostgreSQL inventory idempotency conflict: same key with different SKU is rejected without stock mutation\n');

    assert.equal(await reserveOnce('no-stock-request', 'out-of-stock'), 'unavailable');
    const rolledBack = await pool.query(`SELECT count(*)::int AS count FROM ${q('reservations')} WHERE idempotency_key = 'no-stock-request'`);
    assert.equal(rolledBack.rows[0].count, 0, 'failed reservation must not leave an idempotency record');
    const failedAudit = await pool.query(`SELECT count(*)::int AS count FROM ${q('reservation_audit')} WHERE idempotency_key = 'no-stock-request'`);
    assert.equal(failedAudit.rows[0].count, 0, 'failed reservation must not leave an audit record');
    const auditTotal = await pool.query(`SELECT count(*)::int AS count FROM ${q('reservation_audit')}`);
    assert.equal(auditTotal.rows[0].count, 1, 'only the committed reservation may have an audit row');
    process.stdout.write('PASS PostgreSQL rollback: failed reservation leaves no reservation/idempotency row\n');

    const eventResults = await Promise.all(Array.from({ length: 40 }, () => applyEventOnce('webhook-event-1', { type: 'payment.succeeded', amountMinor: 1250, currency: 'NGN' })));
    assert.equal(eventResults.filter((value) => value === 'applied').length, 1, 'one event effect must be committed');
    assert.equal(eventResults.filter((value) => value === 'duplicate').length, 39);
    await assert.rejects(
      applyEventOnce('webhook-event-1', { type: 'payment.refunded', amountMinor: 1250, currency: 'NGN' }),
      /different payload/,
      'reusing an event idempotency key with different event data must be rejected',
    );
    const effectCount = await pool.query(`SELECT effect_count FROM ${q('effect_counter')} WHERE id = 1`);
    assert.equal(effectCount.rows[0].effect_count, 1, 'database side effect must run once for concurrent duplicate event delivery');
    process.stdout.write('PASS PostgreSQL durable idempotency: 40 concurrent duplicate event deliveries produce one business effect\n');
    process.stdout.write('POSTGRES_POC_INTEGRATION_RESULT=PASS\n');
  } finally {
    await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`PostgreSQL POC integration failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

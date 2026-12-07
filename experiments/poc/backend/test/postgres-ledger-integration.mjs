import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Pool } from 'pg';

if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
  throw new Error('Refusing ledger integration tests outside the isolated PostgreSQL POC database');
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 32 });
const schema = `fynx_ledger_poc_${process.pid}_${Date.now()}`;
const table = (name) => `"${schema}"."${name}"`;
const functionName = `"${schema}"."reject_ledger_mutation"`;

function normalizeEntries(entries) {
  if (!Array.isArray(entries) || entries.length < 2) throw new Error('at least two journal entries are required');
  const normalized = entries.map((entry) => {
    if (!entry || typeof entry.accountId !== 'string' || !entry.accountId.trim()) {
      throw new Error('ledger account id is required');
    }
    if (!['debit', 'credit'].includes(entry.side)) throw new Error('ledger side must be debit or credit');
    if (!Number.isSafeInteger(entry.amountMinor) || entry.amountMinor <= 0) {
      throw new Error('ledger amount must be a positive safe integer in minor units');
    }
    if (typeof entry.currency !== 'string' || !/^[A-Z]{3}$/.test(entry.currency)) {
      throw new Error('ledger currency must be a three-letter uppercase code');
    }
    return {
      accountId: entry.accountId.trim(),
      side: entry.side,
      amountMinor: entry.amountMinor,
      currency: entry.currency,
    };
  });

  const currencies = new Set(normalized.map((entry) => entry.currency));
  if (currencies.size !== 1) throw new Error('all journal entries must use the same currency');
  // Individually safe amounts can have totals beyond Number.MAX_SAFE_INTEGER.
  // BigInt prevents distinct minor-unit totals from rounding to the same Number.
  const debit = normalized
    .filter((entry) => entry.side === 'debit')
    .reduce((sum, item) => sum + BigInt(item.amountMinor), 0n);
  const credit = normalized
    .filter((entry) => entry.side === 'credit')
    .reduce((sum, item) => sum + BigInt(item.amountMinor), 0n);
  if (debit <= 0n || credit <= 0n || debit !== credit) {
    throw new Error('journal debits and credits must be positive and balanced');
  }
  return normalized;
}

function fingerprint(entries) {
  const canonical = [...entries].sort((a, b) =>
    a.accountId.localeCompare(b.accountId) ||
    a.side.localeCompare(b.side) ||
    a.amountMinor - b.amountMinor ||
    a.currency.localeCompare(b.currency),
  );
  return createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

async function postJournal({ idempotencyKey, entries }) {
  if (
    typeof idempotencyKey !== 'string' ||
    !idempotencyKey.trim() ||
    idempotencyKey.trim().length > 128
  ) {
    throw new Error('journal idempotency key must contain 1 to 128 characters');
  }
  const canonicalIdempotencyKey = idempotencyKey.trim();
  const normalized = normalizeEntries(entries);
  const requestHash = fingerprint(normalized);
  const currency = normalized[0].currency;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO ${table('journal_transactions')} (idempotency_key, request_hash, currency)
       VALUES ($1, $2, $3)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
      [canonicalIdempotencyKey, requestHash, currency],
    );

    if (inserted.rowCount === 0) {
      const existing = await client.query(
        `SELECT id, request_hash, currency FROM ${table('journal_transactions')} WHERE idempotency_key = $1`,
        [canonicalIdempotencyKey],
      );
      if (existing.rowCount !== 1) throw new Error('idempotent journal row not found after conflict');
      if (existing.rows[0].request_hash !== requestHash || existing.rows[0].currency !== currency) {
        throw new Error('idempotency key reused with a different journal payload');
      }
      await client.query('COMMIT');
      return { journalId: String(existing.rows[0].id), duplicate: true };
    }

    const journalId = inserted.rows[0].id;
    for (const entry of normalized) {
      await client.query(
        `INSERT INTO ${table('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
         VALUES ($1, $2, $3, $4, $5)`,
        [journalId, entry.accountId, entry.side, entry.amountMinor, entry.currency],
      );
    }
    await client.query('COMMIT');
    return { journalId: String(journalId), duplicate: false };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await pool.query(`CREATE SCHEMA "${schema}"`);
    await pool.query(
      `CREATE TABLE ${table('journal_transactions')} (
        id bigserial PRIMARY KEY,
        idempotency_key text NOT NULL UNIQUE,
        request_hash text NOT NULL,
        currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
        posting_xid xid8 NOT NULL DEFAULT pg_current_xact_id(),
        posted_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await pool.query(
      `CREATE TABLE ${table('ledger_entries')} (
        id bigserial PRIMARY KEY,
        journal_id bigint NOT NULL REFERENCES ${table('journal_transactions')}(id),
        account_id text NOT NULL CHECK (length(trim(account_id)) > 0),
        side text NOT NULL CHECK (side IN ('debit', 'credit')),
        amount_minor bigint NOT NULL CHECK (amount_minor > 0),
        currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    const balanceFunction = `"${schema}"."assert_journal_balanced"`;
    await pool.query(
      `CREATE FUNCTION ${balanceFunction}() RETURNS trigger AS $fn$
       DECLARE
         target_journal_id bigint;
         debit_total numeric;
         credit_total numeric;
         journal_currency char(3);
         mismatched_currency_count bigint;
       BEGIN
         IF TG_TABLE_NAME = 'journal_transactions' THEN
           target_journal_id := NEW.id;
         ELSE
           target_journal_id := NEW.journal_id;
         END IF;
         SELECT
           COALESCE(sum(amount_minor) FILTER (WHERE side = 'debit'), 0),
           COALESCE(sum(amount_minor) FILTER (WHERE side = 'credit'), 0)
         INTO debit_total, credit_total
         FROM ${table('ledger_entries')}
         WHERE journal_id = target_journal_id;
         SELECT currency INTO journal_currency
         FROM ${table('journal_transactions')}
         WHERE id = target_journal_id;
         IF journal_currency IS NULL THEN
           RAISE EXCEPTION 'journal header is missing';
         END IF;
         SELECT count(*) INTO mismatched_currency_count
         FROM ${table('ledger_entries')}
         WHERE journal_id = target_journal_id
           AND currency <> journal_currency;
         IF mismatched_currency_count > 0 THEN
           RAISE EXCEPTION 'ledger entry currency must match journal currency';
         END IF;
         IF debit_total <= 0 OR credit_total <= 0 OR debit_total <> credit_total THEN
           RAISE EXCEPTION 'journal must balance with positive debit and credit totals';
         END IF;
         RETURN NULL;
       END;
       $fn$ LANGUAGE plpgsql`,
    );
    await pool.query(
      `CREATE CONSTRAINT TRIGGER journal_header_balance_at_commit
       AFTER INSERT ON ${table('journal_transactions')}
       DEFERRABLE INITIALLY DEFERRED
       FOR EACH ROW EXECUTE FUNCTION ${balanceFunction}()`,
    );
    await pool.query(
      `CREATE CONSTRAINT TRIGGER ledger_entry_balance_at_commit
       AFTER INSERT ON ${table('ledger_entries')}
       DEFERRABLE INITIALLY DEFERRED
       FOR EACH ROW EXECUTE FUNCTION ${balanceFunction}()`,
    );

    const insertGuardFunction = `"${schema}"."enforce_initial_journal_entries"`;
    await pool.query(
      `CREATE FUNCTION ${insertGuardFunction}() RETURNS trigger AS $guard$
       DECLARE
         journal_xid xid8;
       BEGIN
         SELECT posting_xid INTO journal_xid
         FROM ${table('journal_transactions')} WHERE id = NEW.journal_id;
         IF journal_xid IS NULL OR journal_xid <> pg_current_xact_id() THEN
           RAISE EXCEPTION 'posted journal cannot receive additional entries';
         END IF;
         RETURN NEW;
       END;
       $guard$ LANGUAGE plpgsql`,
    );
    await pool.query(
      `CREATE TRIGGER ledger_entries_initial_transaction_only
       BEFORE INSERT ON ${table('ledger_entries')}
       FOR EACH ROW EXECUTE FUNCTION ${insertGuardFunction}()`,
    );

    await pool.query(
      `CREATE FUNCTION ${functionName}() RETURNS trigger AS $fn$
       BEGIN
         RAISE EXCEPTION 'ledger is append-only';
       END;
       $fn$ LANGUAGE plpgsql`,
    );
    await pool.query(
      `CREATE TRIGGER journal_transactions_append_only
       BEFORE UPDATE OR DELETE ON ${table('journal_transactions')}
       FOR EACH ROW EXECUTE FUNCTION ${functionName}()`,
    );
    await pool.query(
      `CREATE TRIGGER ledger_entries_append_only
       BEFORE UPDATE OR DELETE ON ${table('ledger_entries')}
       FOR EACH ROW EXECUTE FUNCTION ${functionName}()`,
    );

    const valid = [
      { accountId: 'buyer-clearing', side: 'debit', amountMinor: 125000, currency: 'NGN' },
      { accountId: 'seller-payable', side: 'credit', amountMinor: 125000, currency: 'NGN' },
    ];

    await assert.rejects(
      postJournal({
        idempotencyKey: 'unsafe-aggregate-precision',
        entries: [
          { accountId: 'debit-a', side: 'debit', amountMinor: 4503599627370496, currency: 'NGN' },
          { accountId: 'debit-b', side: 'debit', amountMinor: 4503599627370496, currency: 'NGN' },
          { accountId: 'credit-a', side: 'credit', amountMinor: 9007199254740991, currency: 'NGN' },
          { accountId: 'credit-b', side: 'credit', amountMinor: 2, currency: 'NGN' },
        ],
      }),
      /balanced/,
      'exact totals must reject a one-minor-unit imbalance beyond Number safe precision',
    );
    const precisionRejected = await pool.query(
      `SELECT count(*)::int AS count FROM ${table('journal_transactions')}
       WHERE idempotency_key = 'unsafe-aggregate-precision'`,
    );
    assert.equal(precisionRejected.rows[0].count, 0);
    process.stdout.write('PASS ledger precision: BigInt totals reject unsafe aggregate imbalance\\n');
    await assert.rejects(
      postJournal({
        idempotencyKey: 'unbalanced-journal',
        entries: [
          { accountId: 'buyer-clearing', side: 'debit', amountMinor: 125000, currency: 'NGN' },
          { accountId: 'seller-payable', side: 'credit', amountMinor: 124999, currency: 'NGN' },
        ],
      }),
      /balanced/,
      'unbalanced journal must be rejected before it is posted',
    );
    const failedJournal = await pool.query(
      `SELECT count(*)::int AS count FROM ${table('journal_transactions')} WHERE idempotency_key = 'unbalanced-journal'`,
    );
    assert.equal(failedJournal.rows[0].count, 0);
    process.stdout.write('PASS ledger balance: unbalanced journals rejected without a header or entries\\n');

    const directClient = await pool.connect();
    try {
      await directClient.query('BEGIN');
      await directClient.query(
        `INSERT INTO ${table('journal_transactions')} (idempotency_key, request_hash, currency)
         VALUES ('direct-unbalanced', 'synthetic-hash', 'NGN')`,
      );
      await directClient.query(
        `INSERT INTO ${table('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
         SELECT id, 'buyer-clearing', 'debit', 1, 'NGN'
         FROM ${table('journal_transactions')} WHERE idempotency_key = 'direct-unbalanced'`,
      );
      await assert.rejects(
        directClient.query('COMMIT'),
        /journal must balance/,
        'deferred database constraint must reject an unbalanced direct SQL write',
      );
      await directClient.query('ROLLBACK').catch(() => undefined);
    } finally {
      directClient.release();
    }
    const directRejected = await pool.query(
      `SELECT count(*)::int AS count FROM ${table('journal_transactions')} WHERE idempotency_key = 'direct-unbalanced'`,
    );
    assert.equal(directRejected.rows[0].count, 0);
    process.stdout.write('PASS ledger database constraint: deferred trigger rejects unbalanced direct SQL posting\\n');

    const currencyClient = await pool.connect();
    try {
      await currencyClient.query('BEGIN');
      await currencyClient.query(
        `INSERT INTO ${table('journal_transactions')} (idempotency_key, request_hash, currency)
         VALUES ('direct-currency-mismatch', 'synthetic-hash', 'NGN')`,
      );
      await currencyClient.query(
        `INSERT INTO ${table('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
         SELECT id, 'buyer-clearing', 'debit', 100, 'NGN'
         FROM ${table('journal_transactions')} WHERE idempotency_key = 'direct-currency-mismatch'`,
      );
      await currencyClient.query(
        `INSERT INTO ${table('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
         SELECT id, 'seller-payable', 'credit', 100, 'USD'
         FROM ${table('journal_transactions')} WHERE idempotency_key = 'direct-currency-mismatch'`,
      );
      await assert.rejects(
        currencyClient.query('COMMIT'),
        /ledger entry currency must match journal currency/,
        'database must reject balanced mixed-currency journal entries',
      );
      await currencyClient.query('ROLLBACK').catch(() => undefined);
    } finally {
      currencyClient.release();
    }
    const currencyRejected = await pool.query(
      `SELECT count(*)::int AS count FROM ${table('journal_transactions')}
       WHERE idempotency_key = 'direct-currency-mismatch'`,
    );
    assert.equal(currencyRejected.rows[0].count, 0);
    process.stdout.write('PASS ledger currency: deferred trigger rejects mixed-currency journals\\n');

    const concurrent = await Promise.all(
      Array.from({ length: 32 }, () =>
        postJournal({ idempotencyKey: 'order-settlement-event-001', entries: valid }),
      ),
    );
    assert.equal(concurrent.filter((item) => !item.duplicate).length, 1);
    assert.equal(concurrent.filter((item) => item.duplicate).length, 31);
    const journalId = concurrent[0].journalId;
    assert.ok(concurrent.every((item) => item.journalId === journalId));

    const totals = await pool.query(
      `SELECT
        count(*)::int AS entry_count,
        sum(amount_minor) FILTER (WHERE side = 'debit')::bigint AS debits,
        sum(amount_minor) FILTER (WHERE side = 'credit')::bigint AS credits
       FROM ${table('ledger_entries')} WHERE journal_id = $1`,
      [journalId],
    );
    assert.equal(totals.rows[0].entry_count, 2);
    assert.equal(String(totals.rows[0].debits), '125000');
    assert.equal(String(totals.rows[0].credits), '125000');
    process.stdout.write('PASS ledger idempotency: 32 concurrent identical postings create one balanced journal\n');

    await assert.rejects(
      postJournal({
        idempotencyKey: 'order-settlement-event-001',
        entries: [
          { accountId: 'buyer-clearing', side: 'debit', amountMinor: 99999, currency: 'NGN' },
          { accountId: 'seller-payable', side: 'credit', amountMinor: 99999, currency: 'NGN' },
        ],
      }),
      /different journal payload/,
      'same key with different payload must not be accepted as a successful replay',
    );
    const oneJournal = await pool.query(`SELECT count(*)::int AS count FROM ${table('journal_transactions')}`);
    assert.equal(oneJournal.rows[0].count, 1);
    process.stdout.write('PASS ledger idempotency conflict: reused key with different amount is rejected\n');

    const appendClient = await pool.connect();
    try {
      await appendClient.query('BEGIN');
      await assert.rejects(
        appendClient.query(
          `INSERT INTO ${table('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
           VALUES ($1, 'post-hoc-adjustment', 'debit', 10, 'NGN')`,
          [journalId],
        ),
        /posted journal cannot receive additional entries/,
        'a committed journal must not accept new entries in a later transaction',
      );
      await appendClient.query('ROLLBACK').catch(() => undefined);
    } finally {
      appendClient.release();
    }
    process.stdout.write('PASS ledger insertion boundary: entries can only be added in the journal creation transaction\\n');

    await assert.rejects(
      pool.query(
        `UPDATE ${table('ledger_entries')} SET amount_minor = 1 WHERE journal_id = $1`,
        [journalId],
      ),
      /ledger is append-only/,
    );
    await assert.rejects(
      pool.query(
        `DELETE FROM ${table('journal_transactions')} WHERE id = $1`,
        [journalId],
      ),
      /ledger is append-only/,
    );
    const immutable = await pool.query(
      `SELECT count(*)::int AS count, sum(amount_minor)::bigint AS total
       FROM ${table('ledger_entries')} WHERE journal_id = $1`,
      [journalId],
    );
    assert.equal(immutable.rows[0].count, 2);
    assert.equal(String(immutable.rows[0].total), '250000');
    process.stdout.write('PASS ledger immutability: database rejects update/delete of posted journal and entries\n');
    process.stdout.write('POSTGRES_LEDGER_RESULT=PASS\n');
  } finally {
    await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`PostgreSQL ledger POC failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

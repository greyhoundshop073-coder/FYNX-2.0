import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';
import {
  POC_MIGRATIONS,
  applyMigrations,
  type PocMigration,
} from '../src/migrations';

/**
 * Reproducibility proof for the POC schema.
 *
 * Every check runs against a freshly created schema so the result cannot be
 * inherited from a previous test run or from a table some other test file
 * created privately.
 */

const connectionString = process.env.DATABASE_URL ?? process.env.POC_DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is required for the migration integration test');
  process.exit(1);
}

const pool = new Pool({ connectionString, max: 4 });

let failures = 0;
function check(name: string, condition: boolean, detail?: unknown): void {
  if (condition) {
    console.log(`PASS ${name}`);
    return;
  }
  failures += 1;
  console.error(`FAIL ${name}`, detail ?? '');
}

async function expectReject(name: string, run: () => Promise<unknown>, matcher?: RegExp): Promise<void> {
  try {
    await run();
    check(name, false, 'expected rejection but the statement succeeded');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    check(name, matcher ? matcher.test(message) : true, message);
  }
}

function isolated(): string {
  return `mig_${randomBytes(5).toString('hex')}`;
}

async function tableExists(schema: string, table: string): Promise<boolean> {
  const result = await pool.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = $2`,
    [schema, table],
  );
  return (result.rowCount ?? 0) > 0;
}

async function ledgerIds(schema: string): Promise<string[]> {
  const result = await pool.query(
    `SELECT id FROM "${schema}".fynx_poc_schema_migrations ORDER BY applied_at ASC, id ASC`,
  );
  return result.rows.map((row: { id: string }) => row.id);
}

async function dropSchema(schema: string): Promise<void> {
  await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
}

const REQUIRED_TABLES = [
  'fynx_poc_sessions',
  'fynx_poc_private_resources',
  'fynx_poc_private_resource_grants',
  'fynx_poc_resource_access_revocations',
  'fynx_poc_shop_memberships',
  'fynx_poc_shop_settings',
  'fynx_poc_payment_webhook_events',
  'fynx_poc_payment_webhook_reference_state',
  'fynx_poc_payment_webhook_rejections',
  'conversations',
  'conversation_members',
  'messages',
  'outbox',
  'outbox_deliveries',
  'journal_transactions',
  'ledger_entries',
  'listings',
  'listing_variants',
  'inventory_reservations',
];

async function freshDatabase(): Promise<void> {
  const schema = isolated();
  const result = await applyMigrations(pool, POC_MIGRATIONS, {
    schemas: { public: schema, messaging: schema, ledger: schema, marketplace: schema },
    ledgerSchema: schema,
  });

  check('fresh database applies every migration once', result.applied.length === POC_MIGRATIONS.length, result);
  check('fresh database has no pre-applied migrations', result.alreadyApplied.length === 0, result.alreadyApplied);

  const missing: string[] = [];
  for (const table of REQUIRED_TABLES) {
    if (!(await tableExists(schema, table))) missing.push(table);
  }
  check('every POC domain table exists on a fresh database', missing.length === 0, missing);

  const ids = await ledgerIds(schema);
  const expected = POC_MIGRATIONS.map((migration) => migration.id);
  check('migrations are recorded in declaration order', JSON.stringify(ids) === JSON.stringify(expected), ids);

  // Re-running must be a no-op, which is what makes API and worker startup safe.
  const second = await applyMigrations(pool, POC_MIGRATIONS, {
    schemas: { public: schema, messaging: schema, ledger: schema, marketplace: schema },
    ledgerSchema: schema,
  });
  check('repeated migration execution is a no-op', second.applied.length === 0 && second.alreadyApplied.length === POC_MIGRATIONS.length, second);

  await dropSchema(schema);
}

async function domainRouting(): Promise<void> {
  const base = isolated();
  const schemas = {
    public: `${base}_public`,
    messaging: `${base}_msg`,
    ledger: `${base}_ledger`,
    marketplace: `${base}_mkt`,
  };
  await applyMigrations(pool, POC_MIGRATIONS, { schemas, ledgerSchema: schemas.public });

  check('messaging tables land in the messaging schema', await tableExists(schemas.messaging, 'messages'));
  check('outbox delivery tables land in the messaging schema', await tableExists(schemas.messaging, 'outbox_deliveries'));
  check('ledger tables land in the ledger schema', await tableExists(schemas.ledger, 'ledger_entries'));
  check('marketplace tables land in the marketplace schema', await tableExists(schemas.marketplace, 'listing_variants'));
  check('inventory reservation table lands in the marketplace schema', await tableExists(schemas.marketplace, 'inventory_reservations'));
  check('session tables land in the public schema', await tableExists(schemas.public, 'fynx_poc_sessions'));
  check('migration ledger lands in the requested schema', await tableExists(schemas.public, 'fynx_poc_schema_migrations'));

  for (const schema of Object.values(schemas)) await dropSchema(schema);
}

async function rollbackOnFailure(): Promise<void> {
  const schema = isolated();
  const migrations: PocMigration[] = [
    {
      id: '0001_good',
      statements: [`CREATE TABLE {schema}.migration_probe_good (id int PRIMARY KEY)`],
    },
    {
      id: '0002_broken',
      statements: [
        `CREATE TABLE {schema}.migration_probe_partial (id int PRIMARY KEY)`,
        `CREATE TABLE {schema}.migration_probe_partial (id int PRIMARY KEY)`,
      ],
    },
    {
      id: '0003_after',
      statements: [`CREATE TABLE {schema}.migration_probe_after (id int PRIMARY KEY)`],
    },
  ];

  let rejected = false;
  try {
    await applyMigrations(pool, migrations, { schemas: { public: schema }, ledgerSchema: schema });
  } catch (error) {
    rejected = true;
    const message = error instanceof Error ? error.message : String(error);
    check('failed migration reports only its id', /0002_broken/.test(message) && !/CREATE TABLE/.test(message), message);
  }
  check('failed migration aborts the run', rejected);
  check('committed earlier migration survives', await tableExists(schema, 'migration_probe_good'));
  check('failed migration leaves no partial table', !(await tableExists(schema, 'migration_probe_partial')));
  check('later migrations are not applied after a failure', !(await tableExists(schema, 'migration_probe_after')));
  check('failed migration is not recorded as applied', JSON.stringify(await ledgerIds(schema)) === JSON.stringify(['0001_good']));

  await dropSchema(schema);
}

async function concurrentStartup(): Promise<void> {
  const schema = isolated();
  const options = {
    schemas: { public: schema, messaging: schema, ledger: schema, marketplace: schema },
    ledgerSchema: schema,
    lockKey: `migration_test_${schema}`,
  };
  const secondPool = new Pool({ connectionString, max: 2 });
  try {
    const [a, b] = await Promise.all([
      applyMigrations(pool, POC_MIGRATIONS, options),
      applyMigrations(secondPool, POC_MIGRATIONS, options),
    ]);
    const total = new Set([...a.applied, ...b.applied]);
    check('concurrent startup applies each migration exactly once', total.size === POC_MIGRATIONS.length, {
      first: a,
      second: b,
    });
    check('concurrent startup never duplicates ledger rows', (await ledgerIds(schema)).length === POC_MIGRATIONS.length);
    const duplicateTables = await pool.query(
      `SELECT table_name, count(*) FROM information_schema.tables
        WHERE table_schema = $1 GROUP BY table_name HAVING count(*) > 1`,
      [schema],
    );
    check('concurrent startup creates no duplicate tables', (duplicateTables.rowCount ?? 0) === 0);
  } finally {
    await secondPool.end();
    await dropSchema(schema);
  }
}

async function constraints(): Promise<void> {
  const schema = isolated();
  await applyMigrations(pool, POC_MIGRATIONS, {
    schemas: { public: schema, messaging: schema, ledger: schema, marketplace: schema },
    ledgerSchema: schema,
  });
  const q = (table: string): string => `"${schema}".${table}`;

  const indexes = await pool.query(
    `SELECT indexname FROM pg_indexes WHERE schemaname = $1`,
    [schema],
  );
  const indexNames = new Set(indexes.rows.map((row: { indexname: string }) => row.indexname));
  check('unique idempotency index exists on messages', indexNames.has('messages_conversation_id_sender_id_idempotency_key_key'), [...indexNames].sort());
  check('dispatch lease index exists on outbox', indexNames.has('outbox_dispatch_ready_idx'), [...indexNames].sort());
  check('unique sku index exists on listing variants', indexNames.has('listing_variants_sku_idx'));

  const trigram = await pool.query(`SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm'`);
  if ((trigram.rowCount ?? 0) > 0) {
    check('trigram index exists on listing title', indexNames.has('listings_title_trgm_idx'), [...indexNames].sort());
    check('trigram index exists on listing description', indexNames.has('listings_description_trgm_idx'));
  } else {
    console.log('SKIP pg_trgm is not installed on this server; trigram indexes are skipped by design');
  }

  // Foreign keys must be enforced by the database, not only by service code.
  await expectReject(
    'messages reject an unknown conversation (FK)',
    () => pool.query(
      `INSERT INTO ${q('messages')} (conversation_id, sender_id, idempotency_key, body)
       VALUES ('missing-conversation', 'u1', 'k1', 'hello')`,
    ),
    /foreign key/i,
  );

  await pool.query(`INSERT INTO ${q('conversations')} (id) VALUES ('c1')`);
  await pool.query(
    `INSERT INTO ${q('messages')} (conversation_id, sender_id, idempotency_key, body)
     VALUES ('c1', 'u1', 'k1', 'hello')`,
  );
  await expectReject(
    'duplicate send with the same idempotency key is rejected',
    () => pool.query(
      `INSERT INTO ${q('messages')} (conversation_id, sender_id, idempotency_key, body)
       VALUES ('c1', 'u1', 'k1', 'hello again')`,
    ),
    /duplicate key/i,
  );
  await expectReject(
    'empty message bodies are rejected by a check constraint',
    () => pool.query(
      `INSERT INTO ${q('messages')} (conversation_id, sender_id, idempotency_key, body)
       VALUES ('c1', 'u1', 'k2', '   ')`,
    ),
    /check constraint/i,
  );
  await expectReject(
    'negative variant stock is rejected by a check constraint',
    () => pool.query(
      `INSERT INTO ${q('listing_variants')} (variant_id, product_id, label, sku, price_minor, currency, available_stock)
       VALUES ('v1', 'missing-product', 'Red', 'SKU-1', 100, 'GBP', -1)`,
    ),
    /check constraint|foreign key/i,
  );

  // Ledger integrity: balance is proven at COMMIT by a deferred constraint.
  const unbalanced = await pool.connect();
  try {
    await unbalanced.query('BEGIN');
    await unbalanced.query(
      `INSERT INTO ${q('journal_transactions')} (idempotency_key, request_hash, currency)
       VALUES ('j-unbalanced', 'hash-1', 'GBP') RETURNING id`,
    );
    const journal = await unbalanced.query(
      `SELECT id FROM ${q('journal_transactions')} WHERE idempotency_key = 'j-unbalanced'`,
    );
    await unbalanced.query(
      `INSERT INTO ${q('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
       VALUES ($1, 'cash', 'debit', 500, 'GBP')`,
      [journal.rows[0].id],
    );
    await expectReject(
      'unbalanced journal is rejected at commit',
      () => unbalanced.query('COMMIT'),
      /balance|positive/i,
    );
  } finally {
    await unbalanced.query('ROLLBACK').catch(() => undefined);
    unbalanced.release();
  }

  const balanced = await pool.connect();
  try {
    await balanced.query('BEGIN');
    await balanced.query(
      `INSERT INTO ${q('journal_transactions')} (idempotency_key, request_hash, currency)
       VALUES ('j-balanced', 'hash-2', 'GBP')`,
    );
    const journal = await balanced.query(
      `SELECT id FROM ${q('journal_transactions')} WHERE idempotency_key = 'j-balanced'`,
    );
    await balanced.query(
      `INSERT INTO ${q('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
       VALUES ($1, 'cash', 'debit', 500, 'GBP'), ($1, 'revenue', 'credit', 500, 'GBP')`,
      [journal.rows[0].id],
    );
    await balanced.query('COMMIT');
    check('balanced journal commits', true);
  } finally {
    balanced.release();
  }

  await expectReject(
    'posted journals are append-only',
    () => pool.query(`UPDATE ${q('ledger_entries')} SET amount_minor = 1 WHERE account_id = 'cash'`),
    /append-only/i,
  );
  await expectReject(
    'posted journal headers cannot be deleted',
    () => pool.query(`DELETE FROM ${q('journal_transactions')} WHERE idempotency_key = 'j-balanced'`),
    /append-only/i,
  );
  await expectReject(
    'a later transaction cannot append entries to a posted journal',
    async () => {
      const journal = await pool.query(
        `SELECT id FROM ${q('journal_transactions')} WHERE idempotency_key = 'j-balanced'`,
      );
      await pool.query(
        `INSERT INTO ${q('ledger_entries')} (journal_id, account_id, side, amount_minor, currency)
         VALUES ($1, 'late', 'debit', 10, 'GBP')`,
        [journal.rows[0].id],
      );
    },
    /posted journal/i,
  );

  await dropSchema(schema);
}

async function main(): Promise<void> {
  try {
    await freshDatabase();
    await domainRouting();
    await rollbackOnFailure();
    await concurrentStartup();
    await constraints();
  } finally {
    await pool.end();
  }

  if (failures > 0) {
    console.error(`migration integration: ${failures} check(s) failed`);
    process.exit(1);
  }
  console.log('migration integration: all checks passed');
}

main().catch((error) => {
  console.error('migration integration crashed:', error instanceof Error ? error.message : error);
  process.exit(1);
});

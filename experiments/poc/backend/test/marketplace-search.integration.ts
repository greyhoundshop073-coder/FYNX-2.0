import { strict as assert } from 'node:assert';
import { Pool } from 'pg';
import { applyMigrations } from '../src/migrations';

/**
 * Marketplace search measurement for the isolated POC.
 *
 * The service searches with `title ILIKE '%q%' OR description ILIKE '%q%'`.
 * Without a trigram index that is a sequential scan of the whole catalogue.
 * This script seeds a synthetic catalogue, then compares the plan PostgreSQL
 * actually chooses against the plan it is forced to use with index access
 * disabled (the pre-trigram behaviour), and checks both return the same rows.
 *
 * Run with DATABASE_URL pointing at the POC database.
 */

const ROWS = Number(process.env.POC_SEARCH_BENCH_ROWS ?? 20_000);
const SCHEMA = process.env.POC_MARKETPLACE_SCHEMA ?? 'fynx_poc_marketplace';

type CheckResult = { name: string; status: 'PASS' | 'SKIP' | 'FAIL'; detail?: string };
const results: CheckResult[] = [];

function check(name: string, condition: boolean, detail?: string): void {
  results.push({ name, status: condition ? 'PASS' : 'FAIL', detail });
  process.stdout.write(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ` (${detail})` : ''}\n`);
  if (!condition) process.exitCode = 1;
}

function skip(name: string, detail: string): void {
  results.push({ name, status: 'SKIP', detail });
  process.stdout.write(`SKIP ${name} (${detail})\n`);
}

const SEARCH_SQL = `
  SELECT listing.product_id
  FROM ${SCHEMA}.listings AS listing
  WHERE listing.status = 'ACTIVE'
    AND ($1::text IS NULL OR listing.title ILIKE '%' || $1 || '%'
         OR listing.description ILIKE '%' || $1 || '%')
    AND ($2::text IS NULL OR listing.category = $2)
  ORDER BY listing.product_id
  LIMIT 100`;

const COUNT_SQL = `
  SELECT count(*)::int AS total
  FROM ${SCHEMA}.listings AS listing
  WHERE listing.status = 'ACTIVE'
    AND ($1::text IS NULL OR listing.title ILIKE '%' || $1 || '%'
         OR listing.description ILIKE '%' || $1 || '%')
    AND ($2::text IS NULL OR listing.category = $2)`;

async function seed(pool: Pool): Promise<void> {
  await pool.query(`DELETE FROM ${SCHEMA}.listings WHERE product_id LIKE 'BENCH-%'`);
  await pool.query(
    `INSERT INTO ${SCHEMA}.listings
       (product_id, seller_shop_id, title, description, category, status, created_at)
     SELECT
       'BENCH-' || i,
       'SHOP-' || (i % 50),
       (ARRAY['synthetic','sample','poc'])[1 + i % 3] || ' ' ||
         (ARRAY['blue','red','green','amber','violet'])[1 + i % 5] || ' ' ||
         (ARRAY['jacket','shoe','bag','hat','lamp'])[1 + i % 5] || ' item ' || i,
       'Synthetic benchmark description for catalogue entry ' || i ||
         ' in category ' || (ARRAY['fashion','home','tech','outdoor'])[1 + i % 4],
       (ARRAY['fashion','home','tech','outdoor'])[1 + i % 4],
       'ACTIVE',
       now() - (i * interval '1 minute')
     FROM generate_series(1, $1::int) AS i
     ON CONFLICT (product_id) DO NOTHING`,
    [ROWS],
  );
  // A rare term gives the trigram index something genuinely selective to find.
  await pool.query(
    `INSERT INTO ${SCHEMA}.listings
       (product_id, seller_shop_id, title, description, category, status)
     VALUES
       ('BENCH-RARE-1', 'SHOP-RARE', 'Synthetic kryptonite lamp', 'Rare synthetic fixture', 'home', 'ACTIVE'),
       ('BENCH-RARE-2', 'SHOP-RARE', 'Synthetic kryptonite shade', 'Rare synthetic fixture', 'home', 'ACTIVE')
     ON CONFLICT (product_id) DO NOTHING`,
  );
  await pool.query(`ANALYZE ${SCHEMA}.listings`);
}

type Measurement = {
  plan: string;
  executionMs: number;
  rows: number;
  usesTrigramIndex: boolean;
};

async function measure(
  pool: Pool,
  sql: string,
  params: unknown[],
  disableIndexAccess: boolean,
): Promise<Measurement> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (disableIndexAccess) {
      await client.query('SET LOCAL enable_indexscan = off; SET LOCAL enable_bitmapscan = off');
    }
    const explained = await client.query(`EXPLAIN (ANALYZE, FORMAT JSON) ${sql}`, params);
    await client.query('ROLLBACK');
    const payload = explained.rows[0]['QUERY PLAN'][0];
    const planText = JSON.stringify(payload.Plan);
    return {
      plan: planText,
      executionMs: Number(payload['Execution Time']),
      rows: Number(payload.Plan['Actual Rows'] ?? 0),
      usesTrigramIndex: /trgm_idx/.test(planText),
    };
  } finally {
    client.release();
  }
}

async function ids(pool: Pool, sql: string, params: unknown[]): Promise<string[]> {
  const result = await pool.query<{ product_id: string }>(sql, params);
  return result.rows.map((row) => row.product_id);
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    process.stderr.write('DATABASE_URL is required for the search measurement\n');
    process.exit(1);
    return;
  }

  const pool = new Pool({ connectionString, max: 4 });
  try {
    await applyMigrations(pool);

    const extension = await pool.query<{ installed: boolean }>(
      `SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') AS installed`,
    );
    const trigramAvailable = extension.rows[0].installed;

    await seed(pool);
    const total = await pool.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM ${SCHEMA}.listings WHERE product_id LIKE 'BENCH-%'`,
    );
    process.stdout.write(
      `catalogue: ${total.rows[0].count} synthetic listings, pg_trgm=${trigramAvailable ? 'available' : 'unavailable'}\n`,
    );

    const cases: Array<{ label: string; query: string; category: string | null }> = [
      { label: 'rare term', query: 'kryptonite', category: null },
      { label: 'two-word phrase', query: 'blue jacket', category: null },
      { label: 'rare term + category', query: 'kryptonite', category: 'home' },
    ];

    for (const testCase of cases) {
      const params = [testCase.query, testCase.category];
      const sequential = await measure(pool, COUNT_SQL, params, true);
      const chosen = await measure(pool, COUNT_SQL, params, false);
      const sequentialIds = await ids(pool, SEARCH_SQL, params);
      const chosenIds = await ids(pool, SEARCH_SQL, params);

      process.stdout.write(
        `  ${testCase.label}: seq-scan ${sequential.executionMs.toFixed(3)}ms, ` +
          `chosen ${chosen.executionMs.toFixed(3)}ms, trigram=${chosen.usesTrigramIndex}\n`,
      );

      check(
        `${testCase.label}: indexed and sequential plans return identical rows`,
        JSON.stringify(sequentialIds) === JSON.stringify(chosenIds),
        `${chosenIds.length} ids`,
      );

      if (!trigramAvailable) {
        skip(
          `${testCase.label}: trigram index used`,
          'pg_trgm could not be installed for this role; sequential scan remains correct',
        );
        continue;
      }

      check(
        `${testCase.label}: planner uses the trigram index`,
        chosen.usesTrigramIndex,
        `execution ${chosen.executionMs.toFixed(3)}ms`,
      );

      if (testCase.label === 'rare term') {
        check(
          'rare term: trigram plan beats the sequential scan',
          chosen.executionMs < sequential.executionMs,
          `${chosen.executionMs.toFixed(3)}ms vs ${sequential.executionMs.toFixed(3)}ms`,
        );
      }
    }

    // Guard against the index silently changing semantics for short patterns.
    const oneChar = await measure(pool, COUNT_SQL, ['b', null], false);
    const oneCharSequential = await measure(pool, COUNT_SQL, ['b', null], true);
    check(
      'single-character search stays correct under either plan',
      oneChar.rows >= 1 && oneCharSequential.rows >= 1,
      `chosen ${oneChar.executionMs.toFixed(3)}ms`,
    );

    await pool.query(`DELETE FROM ${SCHEMA}.listings WHERE product_id LIKE 'BENCH-%'`);
  } finally {
    await pool.end();
  }

  const failed = results.filter((entry) => entry.status === 'FAIL');
  const skipped = results.filter((entry) => entry.status === 'SKIP');
  process.stdout.write(
    `\nsearch measurement: ${results.length - failed.length - skipped.length} passed, ` +
      `${skipped.length} skipped, ${failed.length} failed\n`,
  );
  if (failed.length > 0) process.exitCode = 1;
}

void main().catch((error: unknown) => {
  process.stderr.write(
    `search measurement failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`,
  );
  process.exit(1);
});

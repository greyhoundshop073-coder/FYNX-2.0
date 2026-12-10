const { Client } = require('pg');

/**
 * Integration tests run against a real PostgreSQL server: transactions, row
 * locks and SKIP LOCKED cannot be verified by a fake. This creates a dedicated
 * database so a developer's local data is never touched.
 */
const TARGET_DATABASE = process.env.TEST_DATABASE_NAME || 'fynx_test';

function baseConnectionString() {
  return (
    process.env.TEST_DATABASE_URL ||
    process.env.DATABASE_URL ||
    'postgres://fynx@127.0.0.1:5432/fynx'
  );
}

module.exports = async () => {
  const url = new URL(baseConnectionString());
  url.pathname = '/postgres';
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      TARGET_DATABASE,
    ]);
    if (existing.rowCount === 0) {
      await client.query(`CREATE DATABASE "${TARGET_DATABASE}"`);
    }
  } finally {
    await client.end();
  }
};

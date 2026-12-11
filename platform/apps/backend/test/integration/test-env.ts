const TARGET_DATABASE = process.env.TEST_DATABASE_NAME ?? 'fynx_test';

/**
 * Points the process at the integration database before Nest constructs
 * EnvService or a pg Pool. Never falls back to SQLite or an in-memory store:
 * the behaviour under test is PostgreSQL-specific.
 */
export function testDatabaseUrl(): string {
  const base =
    process.env.TEST_DATABASE_URL ??
    process.env.DATABASE_URL ??
    'postgres://fynx@127.0.0.1:5432/fynx';
  const url = new URL(base);
  url.pathname = `/${TARGET_DATABASE}`;
  return url.toString();
}

export function configureTestEnv(): void {
  process.env.DATABASE_URL = testDatabaseUrl();
  process.env.NODE_ENV = 'test';
  process.env.OUTBOX_LOCK_SECONDS ??= '60';
  process.env.WORKER_ID ??= 'worker-integration';
}

import { Pool } from 'pg';

/**
 * Ordered, recorded, idempotent schema migrations for the isolated POC.
 *
 * The previous bootstrap ran `CREATE TABLE IF NOT EXISTS` from service code,
 * which cannot express column additions safely and cannot tell an operator which
 * schema revision a database is on. Each migration here is applied once, inside
 * a transaction, and recorded in `fynx_poc_schema_migrations`.
 *
 * `pg_advisory_lock` serializes concurrent startup of the API and the worker so
 * two processes cannot apply the same revision simultaneously.
 */

export type PocMigration = {
  id: string;
  statements: string[];
};

export const POC_MIGRATIONS: PocMigration[] = [
  {
    id: '0001_session_store',
    statements: [
      `CREATE TABLE IF NOT EXISTS public.fynx_poc_sessions (
         token_hash char(64) PRIMARY KEY,
         subject_id text NOT NULL,
         expires_at_ms bigint NOT NULL,
         revoked boolean NOT NULL DEFAULT false,
         created_at timestamptz NOT NULL DEFAULT now(),
         revoked_at timestamptz
       )`,
    ],
  },
  {
    id: '0002_session_rotation',
    statements: [
      `ALTER TABLE public.fynx_poc_sessions
         ADD COLUMN IF NOT EXISTS family_id text,
         ADD COLUMN IF NOT EXISTS rotation integer NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS replaced_by char(64),
         ADD COLUMN IF NOT EXISTS issued_at timestamptz NOT NULL DEFAULT now()`,
      // Existing rows predate rotation families: each is its own family root.
      `UPDATE public.fynx_poc_sessions SET family_id = token_hash WHERE family_id IS NULL`,
      `ALTER TABLE public.fynx_poc_sessions ALTER COLUMN family_id SET NOT NULL`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_sessions_family_idx
         ON public.fynx_poc_sessions (family_id)`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_sessions_expiry_idx
         ON public.fynx_poc_sessions (expires_at_ms)`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_constraint WHERE conname = 'fynx_poc_sessions_rotation_non_negative'
         ) THEN
           ALTER TABLE public.fynx_poc_sessions
             ADD CONSTRAINT fynx_poc_sessions_rotation_non_negative CHECK (rotation >= 0);
         END IF;
       END $$`,
    ],
  },
];

export const MIGRATION_LEDGER_TABLE = 'public.fynx_poc_schema_migrations';

export type MigrationResult = { applied: string[]; alreadyApplied: string[] };

export async function applyMigrations(
  pool: Pool,
  migrations: PocMigration[] = POC_MIGRATIONS,
  lockKey = 'fynx_poc_schema_migrations',
): Promise<MigrationResult> {
  const client = await pool.connect();
  const applied: string[] = [];
  const alreadyApplied: string[] = [];
  let locked = false;
  try {
    await client.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [lockKey]);
    locked = true;
    await client.query(
      `CREATE TABLE IF NOT EXISTS ${MIGRATION_LEDGER_TABLE} (
         id text PRIMARY KEY,
         applied_at timestamptz NOT NULL DEFAULT now()
       )`,
    );

    for (const migration of migrations) {
      const existing = await client.query(
        `SELECT 1 FROM ${MIGRATION_LEDGER_TABLE} WHERE id = $1`,
        [migration.id],
      );
      if (existing.rowCount === 1) {
        alreadyApplied.push(migration.id);
        continue;
      }
      await client.query('BEGIN');
      try {
        for (const statement of migration.statements) {
          await client.query(statement);
        }
        await client.query(`INSERT INTO ${MIGRATION_LEDGER_TABLE} (id) VALUES ($1)`, [migration.id]);
        await client.query('COMMIT');
        applied.push(migration.id);
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        // Only the migration id is surfaced: driver text can contain SQL.
        const reason = error instanceof Error ? error.name : 'unknown error';
        throw new Error(`POC migration ${migration.id} failed (${reason})`);
      }
    }
    return { applied, alreadyApplied };
  } finally {
    if (locked) {
      await client.query('SELECT pg_advisory_unlock(hashtextextended($1, 0))', [lockKey]).catch(() => undefined);
    }
    client.release();
  }
}

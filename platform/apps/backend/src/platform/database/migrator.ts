import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Pool } from 'pg';
import { DomainError } from '../errors/domain-error';

export interface MigrationReport {
  applied: string[];
  skipped: string[];
}

/**
 * Resolved from this file so it works both under ts-node (src/platform/database)
 * and from the compiled output (dist/platform/database).
 */
export const DEFAULT_MIGRATIONS_DIR = path.resolve(__dirname, '../../../migrations');

/**
 * Session-scoped PostgreSQL advisory lock shared by every FYNX process.
 * The two-int form gives this application a stable namespace without depending
 * on a hash collision with an unrelated advisory lock used by another service.
 */
const MIGRATION_LOCK_NAMESPACE = 1_180_190_296; // "FYNX" in ASCII hex
const MIGRATION_LOCK_KEY = 2_003;

interface AppliedRow {
  version: string;
  checksum: string;
}

/**
 * Forward-only, checksum-verified migrations.
 *
 * The advisory lock is acquired before schema_migrations is read and held on a
 * single PostgreSQL session until all files have been applied or checked. This
 * prevents two API instances or an API and the migration CLI from both observing
 * a missing version and racing to run the same migration.
 */
export async function runMigrations(
  pool: Pool,
  directory: string = DEFAULT_MIGRATIONS_DIR,
): Promise<MigrationReport> {
  const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();
  if (files.length === 0) {
    throw new DomainError('INTERNAL', `No migration files found in ${directory}`);
  }

  const client = await pool.connect();
  let lockAcquired = false;
  try {
    await client.query('SELECT pg_advisory_lock($1, $2)', [
      MIGRATION_LOCK_NAMESPACE,
      MIGRATION_LOCK_KEY,
    ]);
    lockAcquired = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version     text PRIMARY KEY,
        name        text NOT NULL,
        checksum    text NOT NULL,
        applied_at  timestamptz NOT NULL DEFAULT now()
      )
    `);

    const appliedRows = await client.query<AppliedRow>(
      'SELECT version, checksum FROM schema_migrations',
    );
    const applied = new Map(appliedRows.rows.map((row) => [row.version, row.checksum]));
    const report: MigrationReport = { applied: [], skipped: [] };

    for (const file of files) {
      const version = file.split('_')[0];
      if (!version) {
        throw new DomainError('INTERNAL', `Migration file "${file}" does not start with a version.`);
      }
      const sql = await readFile(path.join(directory, file), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const previousChecksum = applied.get(version);

      if (previousChecksum !== undefined) {
        if (previousChecksum !== checksum) {
          throw new DomainError(
            'MIGRATION_CHECKSUM_MISMATCH',
            `Migration ${file} was modified after it was applied. Add a new migration instead of editing history.`,
            { version, expected: previousChecksum, actual: checksum },
          );
        }
        report.skipped.push(file);
        continue;
      }

      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
          [version, file, checksum],
        );
        await client.query('COMMIT');
        report.applied.push(file);
        applied.set(version, checksum);
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
      }
    }

    return report;
  } finally {
    let releaseError: Error | undefined;
    if (lockAcquired) {
      // A failed unlock must not return a possibly still-locked session to the
      // pool. pg will discard the client when release receives an error.
      try {
        await client.query('SELECT pg_advisory_unlock($1, $2)', [
          MIGRATION_LOCK_NAMESPACE,
          MIGRATION_LOCK_KEY,
        ]);
      } catch (error) {
        releaseError = error instanceof Error ? error : new Error('PostgreSQL advisory lock release failed');
      }
    }
    client.release(releaseError);
  }
}

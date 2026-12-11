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

interface AppliedRow {
  version: string;
  checksum: string;
}

/**
 * Forward-only, checksum-verified migrations. A migration that was already
 * applied may never change: rewriting history silently desynchronises
 * environments, so a checksum mismatch fails loudly instead.
 */
export async function runMigrations(
  pool: Pool,
  directory: string = DEFAULT_MIGRATIONS_DIR,
): Promise<MigrationReport> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     text PRIMARY KEY,
      name        text NOT NULL,
      checksum    text NOT NULL,
      applied_at  timestamptz NOT NULL DEFAULT now()
    )
  `);

  const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();
  if (files.length === 0) {
    throw new DomainError('INTERNAL', `No migration files found in ${directory}`);
  }

  const appliedRows = await pool.query<AppliedRow>('SELECT version, checksum FROM schema_migrations');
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

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)',
        [version, file, checksum],
      );
      await client.query('COMMIT');
      report.applied.push(file);
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  return report;
}

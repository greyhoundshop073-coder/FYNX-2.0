import type { INestApplication } from '@nestjs/common';
import { createApp } from '../../src/app.factory';
import { DatabaseService } from '../../src/platform/database/database.service';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;

beforeAll(async () => {
  app = await createApp();
  await app.init();
  database = app.get(DatabaseService);
  await database.migrate();
});

afterAll(async () => {
  await app.close();
});

describe('P3 moderation accountability migration', () => {
  it('applies 0016 with moderation review fields, appeals, audit and constraints', async () => {
    const migration = await database.query<{ name: string }>(
      `SELECT name FROM schema_migrations WHERE name = $1`,
      ['0016_p3_moderation_accountability.sql'],
    );
    expect(migration.rows).toEqual([{ name: '0016_p3_moderation_accountability.sql' }]);

    const columns = await database.query<{ column_name: string; data_type: string }>(
      `SELECT column_name, data_type
         FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'content_reports'
          AND column_name IN ('reviewed_by', 'review_reason')
        ORDER BY column_name`,
    );
    expect(columns.rows).toEqual([
      { column_name: 'review_reason', data_type: 'character varying' },
      { column_name: 'reviewed_by', data_type: 'uuid' },
    ]);

    const tables = await database.query<{ table_name: string }>(
      `SELECT table_name
         FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN ('content_moderation_appeals', 'content_moderation_audit')
        ORDER BY table_name`,
    );
    expect(tables.rows).toEqual([
      { table_name: 'content_moderation_appeals' },
      { table_name: 'content_moderation_audit' },
    ]);

    const constraints = await database.query<{ conname: string }>(
      `SELECT conname
         FROM pg_constraint
        WHERE conrelid IN (
          'content_moderation_appeals'::regclass,
          'content_moderation_audit'::regclass
        )
        ORDER BY conname`,
    );
    expect(constraints.rows.map((row) => row.conname)).toEqual(
      expect.arrayContaining([
        'content_moderation_appeals_status_valid',
        'content_moderation_appeals_statement_present',
        'content_moderation_appeals_resolution_shape',
        'content_moderation_audit_decision_valid',
        'content_moderation_audit_reason_present',
      ]),
    );

    const retention = await database.query<{ table_name: string; column_name: string; is_nullable: string; delete_rule: string }>(
      "SELECT c.table_name, c.column_name, c.is_nullable, rc.delete_rule FROM information_schema.columns c JOIN information_schema.key_column_usage k ON k.table_schema = c.table_schema AND k.table_name = c.table_name AND k.column_name = c.column_name JOIN information_schema.referential_constraints rc ON rc.constraint_schema = k.constraint_schema AND rc.constraint_name = k.constraint_name WHERE c.table_schema = 'public' AND ((c.table_name = 'content_reports' AND c.column_name = 'reporter_id') OR (c.table_name = 'content_moderation_appeals' AND c.column_name = 'appellant_id')) ORDER BY c.table_name",
    );
    expect(retention.rows).toEqual([
      { table_name: 'content_moderation_appeals', column_name: 'appellant_id', is_nullable: 'YES', delete_rule: 'SET NULL' },
      { table_name: 'content_reports', column_name: 'reporter_id', is_nullable: 'YES', delete_rule: 'SET NULL' },
    ]);
    const latestMigration = await database.query<{ name: string }>(
      'SELECT name FROM schema_migrations WHERE name = $1',
      ['0017_p3_moderation_retention.sql'],
    );
    expect(latestMigration.rows).toEqual([{ name: '0017_p3_moderation_retention.sql' }]);

    const indexes = await database.query<{ indexname: string }>(
      `SELECT indexname
         FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename IN ('content_moderation_appeals', 'content_moderation_audit')
        ORDER BY indexname`,
    );
    expect(indexes.rows.map((row) => row.indexname)).toEqual(
      expect.arrayContaining([
        'content_moderation_appeals_active_uq',
        'content_moderation_appeals_queue_idx',
        'content_moderation_audit_report_idx',
        'content_moderation_audit_decided_idx',
      ]),
    );
  });
});

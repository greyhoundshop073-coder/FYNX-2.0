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

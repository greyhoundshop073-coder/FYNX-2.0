import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  findBoundaryViolations,
  importSpecifiers,
  type SourceFile,
} from '../../src/platform/boundaries/module-boundaries';
import {
  findTableAccessViolations,
  isKnownTable,
  tablesReferencedIn,
} from '../../src/platform/boundaries/table-ownership';

const SRC_ROOT = path.join(__dirname, '..', '..', 'src');

function collect(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      collect(full, acc);
    } else if (entry.endsWith('.ts')) {
      acc.push(full);
    }
  }
  return acc;
}

function realSourceFiles(): SourceFile[] {
  return collect(SRC_ROOT).map((full) => ({
    path: path.relative(SRC_ROOT, full).split(path.sep).join('/'),
    source: readFileSync(full, 'utf8'),
  }));
}

describe('module boundaries (ADR-002)', () => {
  it('scans the real source tree, not a fixture', () => {
    const files = realSourceFiles();
    expect(files.length).toBeGreaterThan(15);
    expect(files.some((file) => file.path.startsWith('modules/system/'))).toBe(true);
  });

  it('has no cross-module or platform-to-module imports', () => {
    expect(findBoundaryViolations(realSourceFiles())).toEqual([]);
  });

  it('rejects a direct import of another module internals', () => {
    const violations = findBoundaryViolations([
      {
        path: 'modules/marketplace/marketplace.service.ts',
        source: "import { SystemController } from '../system/system.controller';",
      },
    ]);
    expect(violations).toEqual([
      expect.objectContaining({
        file: 'modules/marketplace/marketplace.service.ts',
        imported: '../system/system.controller',
        rule: expect.stringContaining('must not import module "system"'),
      }),
    ]);
  });

  it('rejects the platform depending on a domain module', () => {
    const violations = findBoundaryViolations([
      {
        path: 'platform/outbox/handlers.ts',
        source: "import { SystemModule } from '../../modules/system/system.module';",
      },
    ]);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.rule).toBe('the platform must not depend on a domain module');
  });

  it('allows a module to import the platform and its own files', () => {
    expect(
      findBoundaryViolations([
        {
          path: 'modules/system/system.controller.ts',
          source: [
            "import { PlatformModule } from '../../platform/platform.module';",
            "import { SystemController } from './system.controller';",
            "import type { UnitOfWork } from '../../platform/database/unit-of-work';",
          ].join('\n'),
        },
      ]),
    ).toEqual([]);
  });

  it('sees every import form that could couple modules', () => {
    const specifiers = importSpecifiers(`
      import { a } from './a';
      import type { B } from './b';
      export { c } from './c';
      const d = await import('./d');
      const e = require('./e');
    `);
    expect(specifiers).toEqual(['./a', './b', './c', './d', './e']);
  });
});

describe('table ownership', () => {
  it('extracts referenced tables from SQL, ignoring comments', () => {
    const sql = `
      -- read from a fake table in a comment
      SELECT * FROM outbox_messages m
        JOIN idempotency_keys i ON i.scope = m.topic
       WHERE m.id IN (SELECT id FROM processed_events);
      UPDATE schema_migrations SET checksum = 'x';
    `;
    expect(tablesReferencedIn(sql)).toEqual([
      'idempotency_keys',
      'outbox_messages',
      'processed_events',
      'schema_migrations',
    ]);
  });

  it('lets the platform touch its own tables', () => {
    expect(
      findTableAccessViolations('platform', [
        'INSERT INTO outbox_messages (topic) VALUES ($1)',
        'SELECT * FROM idempotency_keys',
      ]),
    ).toEqual([]);
  });

  it('blocks a domain module from reaching platform tables directly', () => {
    expect(
      findTableAccessViolations('marketplace', ['SELECT * FROM outbox_messages']),
    ).toEqual([{ module: 'marketplace', table: 'outbox_messages', owner: 'platform' }]);
  });

  it('assigns login attempt state to identity and blocks other modules from reaching it', () => {
    expect(isKnownTable('identity_login_attempts')).toBe(true);
    expect(findTableAccessViolations('identity', [
      'INSERT INTO identity_login_attempts (identifier_hash) VALUES ($1)',
    ])).toEqual([]);
    expect(findTableAccessViolations('marketplace', [
      'SELECT * FROM identity_login_attempts',
    ])).toEqual([
      { module: 'marketplace', table: 'identity_login_attempts', owner: 'identity' },
    ]);
  });

  it('assigns media metadata to media and blocks other modules from reaching it', () => {
    expect(isKnownTable('media_assets')).toBe(true);
    expect(findTableAccessViolations('media', [
      'INSERT INTO media_assets (id, owner_user_id) VALUES ($1, $2)',
    ])).toEqual([]);
    expect(findTableAccessViolations('marketplace', [
      'SELECT * FROM media_assets',
    ])).toEqual([
      { module: 'marketplace', table: 'media_assets', owner: 'media' },
    ]);
  });

  it('assigns notification preference, quiet-hours and consent tables to notifications', () => {
    expect(isKnownTable('notification_preferences')).toBe(true);
    expect(findTableAccessViolations('notifications', [
      'INSERT INTO notification_preferences (user_id, category) VALUES ($1, $2)',
      'SELECT * FROM notification_quiet_hours',
      'INSERT INTO notification_push_consent_events (user_id, action) VALUES ($1, $2)',
    ])).toEqual([]);
    expect(findTableAccessViolations('marketplace', ['SELECT * FROM notification_preferences']))
      .toEqual([{ module: 'marketplace', table: 'notification_preferences', owner: 'notifications' }]);
  });

  it('assigns in-app notification records and event receipts to notifications', () => {
    expect(isKnownTable('notifications')).toBe(true);
    expect(isKnownTable('notification_event_receipts')).toBe(true);
    expect(findTableAccessViolations('notifications', [
      'INSERT INTO notifications (recipient_user_id, type) VALUES ($1, $2)',
      'SELECT * FROM notification_event_receipts',
    ])).toEqual([]);
    expect(findTableAccessViolations('marketplace', [
      'SELECT * FROM notifications',
      'SELECT * FROM notification_event_receipts',
    ])).toEqual([
      { module: 'marketplace', table: 'notifications', owner: 'notifications' },
      { module: 'marketplace', table: 'notification_event_receipts', owner: 'notifications' },
    ]);
  });

  it('ignores unknown tables that no module has claimed yet', () => {
    expect(isKnownTable('fynx_wallets')).toBe(false);
    expect(findTableAccessViolations('marketplace', ['SELECT * FROM fynx_wallets'])).toEqual([]);
  });
});


describe('messaging table ownership', () => {
  it('assigns conversation, participant and message records to messaging', () => {
    expect(isKnownTable('messaging_conversations')).toBe(true);
    expect(isKnownTable('messaging_participants')).toBe(true);
    expect(isKnownTable('messaging_messages')).toBe(true);
    expect(findTableAccessViolations('messaging', [
      'INSERT INTO messaging_conversations (id, created_by) VALUES ($1, $2)',
      'SELECT * FROM messaging_participants',
      'INSERT INTO messaging_messages (id, conversation_id) VALUES ($1, $2)',
    ])).toEqual([]);
    expect(findTableAccessViolations('content', [
      'SELECT * FROM messaging_conversations',
    ])).toEqual([{ module: 'content', table: 'messaging_conversations', owner: 'messaging' }]);
  });
});


describe('Marketplace table ownership', () => {
  it('assigns shop and product catalogue records to the Marketplace module', () => {
    expect(isKnownTable('marketplace_shops')).toBe(true);
    expect(isKnownTable('marketplace_products')).toBe(true);
    expect(findTableAccessViolations('marketplace', [
      'INSERT INTO marketplace_shops (id, owner_user_id) VALUES ($1, $2)',
      'SELECT * FROM marketplace_products',
    ])).toEqual([]);
    expect(findTableAccessViolations('profiles', [
      'SELECT * FROM marketplace_products',
    ])).toEqual([
      { module: 'profiles', table: 'marketplace_products', owner: 'marketplace' },
    ]);
  });
});

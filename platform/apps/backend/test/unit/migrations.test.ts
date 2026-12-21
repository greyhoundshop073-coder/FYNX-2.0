import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const MIGRATIONS_DIR = path.resolve(__dirname, '../../migrations');

describe('database migration files (P2-003 ordering/idempotency invariants)', () => {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  it('uses unique, zero-padded numeric versions in ascending order with contiguous numbering', () => {
    const versions = files.map((file) => file.split('_')[0]!);
    expect(new Set(versions).size).toBe(files.length);
    for (const version of versions) expect(version).toMatch(/^\d{4}$/);
    expect(versions).toEqual([...versions].sort());
    const numbers = versions.map(Number);
    expect(numbers[0]).toBe(1);
    for (let i = 1; i < numbers.length; i += 1) {
      expect(numbers[i]).toBe(numbers[i - 1]! + 1);
    }
  });

  it('does not contain destructive statements that would break forward-only history', () => {
    for (const file of files) {
      const sql = readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
      expect(sql).not.toMatch(/\bDROP\s+DATABASE\b/i);
      expect(sql).not.toMatch(/\bTRUNCATE\b/i);
    }
  });

  it('adds the P2 lifecycle/device-token schema idempotently', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0012_media_lifecycle_and_device_tokens.sql'), 'utf8');
    expect(sql).toContain('ADD COLUMN IF NOT EXISTS retention_expires_at');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS notification_device_tokens');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS identity_deletion_requests');
    expect(sql).toContain('token_sha256 char(64) NOT NULL UNIQUE');
  });

  it('adds the P3-001 account lifecycle schema with deletion confirmation and retention state', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0013_p3_identity_account_lifecycle.sql'), 'utf8');
    expect(sql).toContain('account_status text NOT NULL');
    expect(sql).toContain('confirmation_method');
    expect(sql).toContain('completed_at timestamptz');
    expect(sql).toContain("'account_deletion'");
    expect(sql).toContain("'identity.account_deletion_completed'");
  });

  it('adds the P3 UGC policy acceptance schema for versioned Terms and Community Standards consent', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0018_p3_ugc_policy_acceptance.sql'), 'utf8');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS content_policy_acceptances');
    expect(sql).toContain('terms_accepted_at timestamptz NOT NULL');
    expect(sql).toContain('community_standards_accepted_at timestamptz NOT NULL');
    expect(sql).toContain('PRIMARY KEY (user_id, policy_version)');
  });

  it('adds the P3-002 profiles and social graph schema with ownership and privacy constraints', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0014_p3_profiles_social.sql'), 'utf8');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS profiles');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS profile_follows');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS profile_blocks');
    expect(sql).toContain("status IN ('active', 'pending')");
    expect(sql).toContain('profile_follows_not_self');
    expect(sql).toContain('profile_blocks_not_self');
    expect(sql).toContain('profiles_business_category_required');
  });

  it('adds the P3 Marketplace catalogue with verified-shop publication and inventory invariants', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0021_p3_marketplace_catalogue.sql'), 'utf8');
    expect(sql).toContain('CREATE TABLE marketplace_shops');
    expect(sql).toContain('CREATE TABLE marketplace_products');
    expect(sql).toContain("verification_state IN ('pending','verified','rejected')");
    expect(sql).toContain("status IN ('draft','published','unlisted','removed')");
    expect(sql).toContain('marketplace_products_published_media_required');
    expect(sql).toContain('price_minor > 0');
    expect(sql).toContain('stock_quantity >= 0');
  });
  it('adds permission-checked group conversations with unread watermarks and client idempotency', () => {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, '0022_p3_group_messages.sql'), 'utf8');
    expect(sql).toContain('CREATE TABLE content_group_messages');
    expect(sql).toContain('UNIQUE (sender_user_id, client_message_id)');
    expect(sql).toContain('messages_last_read_at');
    expect(sql).toContain('content_group_messages_group_created_idx');
    expect(sql).toContain('body_valid');
  });

});

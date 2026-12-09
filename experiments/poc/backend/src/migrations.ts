import { Pool } from 'pg';

/**
 * Ordered, recorded, idempotent schema migrations for the isolated POC.
 *
 * Every table the backend needs must be created here. Service `onModuleInit`
 * hooks and test files must not run their own DDL: a schema that only exists
 * because a particular test file created it is not reproducible, and a fresh
 * database would fail on first request.
 *
 * Domains:
 *  - `public`      sessions, authorization grants, payment webhook receipts
 *  - `messaging`   conversations, memberships, messages, outbox, deliveries
 *  - `ledger`      journal transactions, entries, balance + append-only guards
 *  - `marketplace` listings, variants, search indexes
 *  - `public`      also media assets, posts, notifications, idempotency keys
 *                  (TASK-04/TASK-05/TASK-07 social journeys)
 *
 * Each statement may contain `{schema}` (a quoted identifier) and
 * `{schemaLiteral}` (a single-quoted literal) so the same migration set can be
 * applied to the default POC schemas or to an isolated test schema.
 *
 * `pg_advisory_lock` serializes concurrent startup of the API and the worker so
 * two processes cannot apply the same revision simultaneously.
 */

export type MigrationDomain = 'public' | 'messaging' | 'ledger' | 'marketplace';

export type PocMigration = {
  id: string;
  /** Target schema family. Defaults to `public`. */
  domain?: MigrationDomain;
  /** SQL statements; `{schema}`/`{schemaLiteral}` are resolved at apply time. */
  statements: string[];
};

const SESSION_MIGRATIONS: PocMigration[] = [
  {
    id: '0001_session_store',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_sessions (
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
      `ALTER TABLE {schema}.fynx_poc_sessions
         ADD COLUMN IF NOT EXISTS family_id text,
         ADD COLUMN IF NOT EXISTS rotation integer NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS replaced_by char(64),
         ADD COLUMN IF NOT EXISTS issued_at timestamptz NOT NULL DEFAULT now()`,
      // Existing rows predate rotation families: each is its own family root.
      `UPDATE {schema}.fynx_poc_sessions SET family_id = token_hash WHERE family_id IS NULL`,
      `ALTER TABLE {schema}.fynx_poc_sessions ALTER COLUMN family_id SET NOT NULL`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_sessions_family_idx
         ON {schema}.fynx_poc_sessions (family_id)`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_sessions_expiry_idx
         ON {schema}.fynx_poc_sessions (expires_at_ms)`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_constraint WHERE conname = 'fynx_poc_sessions_rotation_non_negative'
         ) THEN
           ALTER TABLE {schema}.fynx_poc_sessions
             ADD CONSTRAINT fynx_poc_sessions_rotation_non_negative CHECK (rotation >= 0);
         END IF;
       END $$`,
    ],
  },
];

const AUTHORIZATION_MIGRATIONS: PocMigration[] = [
  {
    id: '0003_authorization',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_private_resources (
         resource_id text PRIMARY KEY,
         owner_id text NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now(),
         UNIQUE (resource_id, owner_id)
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_private_resource_grants (
         resource_id text NOT NULL,
         owner_id text NOT NULL,
         grantee_id text NOT NULL,
         permission text NOT NULL CHECK (permission IN ('VIEW')),
         granted_at timestamptz NOT NULL DEFAULT now(),
         revoked_at timestamptz,
         revoked_by text,
         PRIMARY KEY (resource_id, grantee_id),
         FOREIGN KEY (resource_id, owner_id)
           REFERENCES {schema}.fynx_poc_private_resources (resource_id, owner_id)
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_grants_grantee_idx
         ON {schema}.fynx_poc_private_resource_grants (grantee_id)
         WHERE revoked_at IS NULL`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_resource_access_revocations (
         idempotency_key text PRIMARY KEY,
         owner_id text NOT NULL,
         resource_id text NOT NULL,
         grantee_id text NOT NULL,
         request_fingerprint text NOT NULL,
         revoked_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_shop_memberships (
         shop_id text NOT NULL,
         user_id text NOT NULL,
         role text NOT NULL CHECK (role IN ('OWNER', 'CATALOG_EDITOR', 'SUPPORT')),
         active boolean NOT NULL DEFAULT true,
         membership_version bigint NOT NULL DEFAULT 1 CHECK (membership_version > 0),
         updated_at timestamptz NOT NULL DEFAULT now(),
         PRIMARY KEY (shop_id, user_id)
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_shop_memberships_user_idx
         ON {schema}.fynx_poc_shop_memberships (user_id)
         WHERE active`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_shop_settings (
         shop_id text NOT NULL,
         setting_key text NOT NULL,
         setting_value jsonb NOT NULL,
         updated_at timestamptz NOT NULL DEFAULT now(),
         PRIMARY KEY (shop_id, setting_key)
       )`,
    ],
  },
];

const WEBHOOK_MIGRATIONS: PocMigration[] = [
  {
    id: '0004_payment_webhook',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_payment_webhook_events (
         event_id text PRIMARY KEY,
         event_type text NOT NULL
           CHECK (event_type IN ('payment.succeeded', 'payment.failed', 'payment.refunded')),
         payload_hash char(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$'),
         received_at timestamptz NOT NULL DEFAULT now()
       )`,
      // Ordering and replay metadata is additive so existing POC databases
      // upgrade in place instead of requiring a drop.
      `ALTER TABLE {schema}.fynx_poc_payment_webhook_events
         ADD COLUMN IF NOT EXISTS reference text,
         ADD COLUMN IF NOT EXISTS event_sequence bigint,
         ADD COLUMN IF NOT EXISTS signed_at_ms bigint,
         ADD COLUMN IF NOT EXISTS applied boolean NOT NULL DEFAULT false`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_payment_webhook_reference_state (
         reference text PRIMARY KEY,
         last_sequence bigint,
         last_event_id text,
         last_event_type text,
         updated_at timestamptz NOT NULL DEFAULT now()
       )`,
      // Rejected deliveries are audited so an operator can reconcile a provider
      // retry that was refused. Only fixed reason codes are stored: raw payload
      // text may contain customer data.
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_payment_webhook_rejections (
         id bigserial PRIMARY KEY,
         event_id text,
         reference text,
         reason text NOT NULL,
         payload_hash char(64),
         signed_at_ms bigint,
         clock_skew_ms bigint,
         received_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_webhook_rejections_received_idx
         ON {schema}.fynx_poc_payment_webhook_rejections (received_at DESC)`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_webhook_rejections_event_idx
         ON {schema}.fynx_poc_payment_webhook_rejections (event_id)`,
    ],
  },
];

const MESSAGING_MIGRATIONS: PocMigration[] = [
  {
    id: '0005_messaging_and_outbox',
    domain: 'messaging',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.conversations (
         id text PRIMARY KEY,
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.conversation_members (
         conversation_id text NOT NULL
           REFERENCES {schema}.conversations (id) ON DELETE CASCADE,
         user_id text NOT NULL,
         active boolean NOT NULL DEFAULT true,
         PRIMARY KEY (conversation_id, user_id)
       )`,
      `CREATE INDEX IF NOT EXISTS conversation_members_user_idx
         ON {schema}.conversation_members (user_id)`,
      `CREATE TABLE IF NOT EXISTS {schema}.messages (
         id bigserial PRIMARY KEY,
         conversation_id text NOT NULL
           REFERENCES {schema}.conversations (id) ON DELETE CASCADE,
         sender_id text NOT NULL,
         idempotency_key text NOT NULL,
         body text NOT NULL CHECK (length(trim(body)) > 0),
         context_product_id text,
         created_at timestamptz NOT NULL DEFAULT now(),
         UNIQUE (conversation_id, sender_id, idempotency_key)
       )`,
      `CREATE INDEX IF NOT EXISTS messages_conversation_order_idx
         ON {schema}.messages (conversation_id, id)`,
      `CREATE TABLE IF NOT EXISTS {schema}.outbox (
         id bigserial PRIMARY KEY,
         event_key text NOT NULL UNIQUE,
         event_type text NOT NULL,
         aggregate_id text NOT NULL,
         payload jsonb NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now(),
         published_at timestamptz,
         attempts integer NOT NULL DEFAULT 0,
         available_at timestamptz NOT NULL DEFAULT now(),
         locked_until timestamptz,
         lock_token uuid,
         last_error text,
         dead_lettered_at timestamptz
       )`,
      // Existing messaging fixtures/databases may already have the original
      // outbox shape. CREATE TABLE IF NOT EXISTS does not add newer columns
      // to an existing table, so upgrade it before creating the partial index.
      `ALTER TABLE {schema}.outbox
         ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0,
         ADD COLUMN IF NOT EXISTS available_at timestamptz NOT NULL DEFAULT now(),
         ADD COLUMN IF NOT EXISTS locked_until timestamptz,
         ADD COLUMN IF NOT EXISTS lock_token uuid,
         ADD COLUMN IF NOT EXISTS last_error text,
         ADD COLUMN IF NOT EXISTS dead_lettered_at timestamptz`,
      // Leases are scanned on every dispatch tick: index only claimable rows.
      `CREATE INDEX IF NOT EXISTS outbox_dispatch_ready_idx
         ON {schema}.outbox (available_at, id)
         WHERE published_at IS NULL AND dead_lettered_at IS NULL`,
      `CREATE TABLE IF NOT EXISTS {schema}.outbox_deliveries (
         event_key text PRIMARY KEY,
         event_type text NOT NULL,
         aggregate_id text NOT NULL,
         payload jsonb NOT NULL,
         delivered_at timestamptz NOT NULL DEFAULT now()
       )`,
    ],
  },
];

const LEDGER_MIGRATIONS: PocMigration[] = [
  {
    id: '0006_ledger_integrity',
    domain: 'ledger',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.journal_transactions (
         id bigserial PRIMARY KEY,
         idempotency_key text NOT NULL UNIQUE,
         request_hash text NOT NULL,
         currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
         posting_xid xid8 NOT NULL DEFAULT pg_current_xact_id(),
         posted_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.ledger_entries (
         id bigserial PRIMARY KEY,
         journal_id bigint NOT NULL REFERENCES {schema}.journal_transactions (id),
         account_id text NOT NULL CHECK (length(trim(account_id)) > 0),
         side text NOT NULL CHECK (side IN ('debit', 'credit')),
         amount_minor bigint NOT NULL CHECK (amount_minor > 0),
         currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS ledger_entries_journal_idx
         ON {schema}.ledger_entries (journal_id)`,
      // Deferred constraint triggers: balance is proven at COMMIT, so entries
      // can be inserted one at a time inside a single transaction.
      `CREATE OR REPLACE FUNCTION {schema}.assert_journal_balanced() RETURNS trigger AS $fn$
       DECLARE
         target_journal_id bigint;
         debit_total numeric;
         credit_total numeric;
         journal_currency char(3);
         mismatched_currency_count bigint;
       BEGIN
         IF TG_TABLE_NAME = 'journal_transactions' THEN
           target_journal_id := NEW.id;
         ELSE
           target_journal_id := NEW.journal_id;
         END IF;
         SELECT
           COALESCE(sum(amount_minor) FILTER (WHERE side = 'debit'), 0),
           COALESCE(sum(amount_minor) FILTER (WHERE side = 'credit'), 0)
         INTO debit_total, credit_total
         FROM {schema}.ledger_entries
         WHERE journal_id = target_journal_id;
         SELECT currency INTO journal_currency
         FROM {schema}.journal_transactions
         WHERE id = target_journal_id;
         IF journal_currency IS NULL THEN
           RAISE EXCEPTION 'journal header is missing';
         END IF;
         SELECT count(*) INTO mismatched_currency_count
         FROM {schema}.ledger_entries
         WHERE journal_id = target_journal_id
           AND currency <> journal_currency;
         IF mismatched_currency_count > 0 THEN
           RAISE EXCEPTION 'ledger entry currency must match journal currency';
         END IF;
         IF debit_total <= 0 OR credit_total <= 0 OR debit_total <> credit_total THEN
           RAISE EXCEPTION 'journal must balance with positive debit and credit totals';
         END IF;
         RETURN NULL;
       END;
       $fn$ LANGUAGE plpgsql`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_trigger
           WHERE tgname = 'journal_header_balance_at_commit'
             AND tgrelid = '{schema}.journal_transactions'::regclass
         ) THEN
           CREATE CONSTRAINT TRIGGER journal_header_balance_at_commit
             AFTER INSERT ON {schema}.journal_transactions
             DEFERRABLE INITIALLY DEFERRED
             FOR EACH ROW EXECUTE FUNCTION {schema}.assert_journal_balanced();
         END IF;
       END $$`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_trigger
           WHERE tgname = 'ledger_entry_balance_at_commit'
             AND tgrelid = '{schema}.ledger_entries'::regclass
         ) THEN
           CREATE CONSTRAINT TRIGGER ledger_entry_balance_at_commit
             AFTER INSERT ON {schema}.ledger_entries
             DEFERRABLE INITIALLY DEFERRED
             FOR EACH ROW EXECUTE FUNCTION {schema}.assert_journal_balanced();
         END IF;
       END $$`,
      // A posted journal is immutable: entries may only be added by the
      // transaction that created the header.
      `CREATE OR REPLACE FUNCTION {schema}.enforce_initial_journal_entries() RETURNS trigger AS $guard$
       DECLARE
         journal_xid xid8;
       BEGIN
         SELECT posting_xid INTO journal_xid
         FROM {schema}.journal_transactions WHERE id = NEW.journal_id;
         IF journal_xid IS NULL OR journal_xid <> pg_current_xact_id() THEN
           RAISE EXCEPTION 'posted journal cannot receive additional entries';
         END IF;
         RETURN NEW;
       END;
       $guard$ LANGUAGE plpgsql`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_trigger
           WHERE tgname = 'ledger_entries_initial_transaction_only'
             AND tgrelid = '{schema}.ledger_entries'::regclass
         ) THEN
           CREATE TRIGGER ledger_entries_initial_transaction_only
             BEFORE INSERT ON {schema}.ledger_entries
             FOR EACH ROW EXECUTE FUNCTION {schema}.enforce_initial_journal_entries();
         END IF;
       END $$`,
      `CREATE OR REPLACE FUNCTION {schema}.ledger_append_only_guard() RETURNS trigger AS $fn$
       BEGIN
         RAISE EXCEPTION 'ledger is append-only';
       END;
       $fn$ LANGUAGE plpgsql`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_trigger
           WHERE tgname = 'journal_transactions_append_only'
             AND tgrelid = '{schema}.journal_transactions'::regclass
         ) THEN
           CREATE TRIGGER journal_transactions_append_only
             BEFORE UPDATE OR DELETE ON {schema}.journal_transactions
             FOR EACH ROW EXECUTE FUNCTION {schema}.ledger_append_only_guard();
         END IF;
       END $$`,
      `DO $$
       BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_trigger
           WHERE tgname = 'ledger_entries_append_only'
             AND tgrelid = '{schema}.ledger_entries'::regclass
         ) THEN
           CREATE TRIGGER ledger_entries_append_only
             BEFORE UPDATE OR DELETE ON {schema}.ledger_entries
             FOR EACH ROW EXECUTE FUNCTION {schema}.ledger_append_only_guard();
         END IF;
       END $$`,
    ],
  },
];

const MARKETPLACE_MIGRATIONS: PocMigration[] = [
  {
    id: '0007_marketplace_catalogue',
    domain: 'marketplace',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.listings (
         product_id text PRIMARY KEY,
         seller_shop_id text NOT NULL,
         title text NOT NULL CHECK (length(trim(title)) > 0),
         description text NOT NULL,
         category text NOT NULL,
         status text NOT NULL CHECK (status IN ('ACTIVE', 'UNLISTED', 'DELETED')),
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.listing_variants (
         variant_id text PRIMARY KEY,
         product_id text NOT NULL REFERENCES {schema}.listings (product_id) ON DELETE CASCADE,
         label text NOT NULL,
         sku text NOT NULL,
         price_minor bigint NOT NULL CHECK (price_minor > 0),
         currency char(3) NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
         available_stock integer NOT NULL CHECK (available_stock >= 0)
       )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS listing_variants_sku_idx
         ON {schema}.listing_variants (sku)`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_marketplace_active_category_idx
         ON {schema}.listings (category, created_at DESC)
         WHERE status = 'ACTIVE'`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_marketplace_seller_idx
         ON {schema}.listings (seller_shop_id, created_at DESC)
         WHERE status = 'ACTIVE'`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_marketplace_variants_product_idx
         ON {schema}.listing_variants (product_id, variant_id)`,
      // Trigram search is an optional capability: a managed PostgreSQL instance
      // may not allow CREATE EXTENSION. The catalogue still works with the
      // sequential ILIKE scan; only the index is skipped.
      `DO $$
       BEGIN
         CREATE EXTENSION IF NOT EXISTS pg_trgm;
       EXCEPTION WHEN OTHERS THEN
         RAISE NOTICE 'pg_trgm unavailable: %', SQLERRM;
       END $$`,
      `DO $$
       BEGIN
         IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') THEN
           EXECUTE format(
             'CREATE INDEX IF NOT EXISTS listings_title_trgm_idx ON %I.listings USING gin (title gin_trgm_ops)',
             {schemaLiteral}
           );
           EXECUTE format(
             'CREATE INDEX IF NOT EXISTS listings_description_trgm_idx ON %I.listings USING gin (description gin_trgm_ops)',
             {schemaLiteral}
           );
         END IF;
       END $$`,
    ],
  },
  {
    id: '0008_inventory_reservations',
    domain: 'marketplace',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.inventory_reservations (
         reservation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
         buyer_id text NOT NULL,
         idempotency_key text NOT NULL CHECK (length(idempotency_key) BETWEEN 8 AND 128),
         request_fingerprint char(64) NOT NULL CHECK (request_fingerprint ~ '^[0-9a-f]{64}: PocMigration[] = [
  {
    id: '0008_social_journeys',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_media_assets (
         asset_id text PRIMARY KEY,
         owner_id text NOT NULL,
         media_type text NOT NULL CHECK (media_type IN ('image', 'video')),
         byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 26214400),
         checksum text NOT NULL CHECK (checksum ~ '^[0-9a-f]{64}$'),
         status text NOT NULL CHECK (status IN ('pending', 'uploaded', 'failed')),
         created_at timestamptz NOT NULL DEFAULT now(),
         updated_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_media_assets_owner_idx
         ON {schema}.fynx_poc_media_assets (owner_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_posts (
         post_id text PRIMARY KEY,
         author_id text NOT NULL,
         body text NOT NULL CHECK (length(trim(body)) > 0),
         status text NOT NULL CHECK (status IN ('published')),
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_posts_author_idx
         ON {schema}.fynx_poc_posts (author_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_post_media (
         post_id text NOT NULL REFERENCES {schema}.fynx_poc_posts (post_id) ON DELETE CASCADE,
         asset_id text NOT NULL REFERENCES {schema}.fynx_poc_media_assets (asset_id),
         position integer NOT NULL CHECK (position >= 0),
         PRIMARY KEY (post_id, asset_id)
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_notifications (
         notification_id text PRIMARY KEY,
         recipient_id text NOT NULL,
         target_type text NOT NULL,
         target_id text NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_notifications_recipient_idx
         ON {schema}.fynx_poc_notifications (recipient_id, created_at DESC)`,
      // One row per (principal, scope, key). The stored request hash lets a
      // replay return the original resource while a reused key with a different
      // payload is rejected instead of silently overwriting.
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_idempotency (
         principal_id text NOT NULL,
         scope text NOT NULL,
         idem_key text NOT NULL,
         request_hash text NOT NULL,
         resource_id text,
         created_at timestamptz NOT NULL DEFAULT now(),
         PRIMARY KEY (principal_id, scope, idem_key)
       )`,
    ],
  },
];

export const SESSION_MIGRATION_SET = SESSION_MIGRATIONS;
export const AUTHORIZATION_MIGRATION_SET = AUTHORIZATION_MIGRATIONS;
export const WEBHOOK_MIGRATION_SET = WEBHOOK_MIGRATIONS;
export const MESSAGING_MIGRATION_SET = MESSAGING_MIGRATIONS;
export const LEDGER_MIGRATION_SET = LEDGER_MIGRATIONS;
export const MARKETPLACE_MIGRATION_SET = MARKETPLACE_MIGRATIONS;
export const SOCIAL_JOURNEY_MIGRATION_SET = SOCIAL_JOURNEY_MIGRATIONS;

/** Complete ordered POC schema, applied at API/worker startup. */
export const POC_MIGRATIONS: PocMigration[] = [
  ...SESSION_MIGRATIONS,
  ...AUTHORIZATION_MIGRATIONS,
  ...WEBHOOK_MIGRATIONS,
  ...MESSAGING_MIGRATIONS,
  ...LEDGER_MIGRATIONS,
  ...MARKETPLACE_MIGRATIONS,
  ...SOCIAL_JOURNEY_MIGRATIONS,
];

export const MIGRATION_LEDGER_TABLE = 'public.fynx_poc_schema_migrations';
const MIGRATION_LEDGER_NAME = 'fynx_poc_schema_migrations';

export type MigrationResult = { applied: string[]; alreadyApplied: string[] };

export type MigrationOptions = {
  /** Overrides the target schema for one or more domains (isolated tests). */
  schemas?: Partial<Record<MigrationDomain, string>>;
  /** Schema holding the migration ledger. Defaults to `public`. */
  ledgerSchema?: string;
  /** Advisory lock name; serializes concurrent startup. */
  lockKey?: string;
};

const SCHEMA_NAME = /^[a-z_][a-z0-9_]{0,47}$/;

export function defaultSchemas(env: NodeJS.ProcessEnv = process.env): Record<MigrationDomain, string> {
  return {
    public: 'public',
    messaging: env.POC_MESSAGING_SCHEMA ?? 'fynx_poc_messaging',
    ledger: env.POC_LEDGER_SCHEMA ?? 'fynx_poc_ledger',
    marketplace: env.POC_MARKETPLACE_SCHEMA ?? 'fynx_poc_marketplace',
  };
}

function assertSchemaName(name: string): string {
  if (!SCHEMA_NAME.test(name)) {
    throw new Error('Invalid isolated POC schema name');
  }
  return name;
}

/** Renders a migration's statements for the resolved schema set. */
export function renderStatements(
  migration: PocMigration,
  schemas: Record<MigrationDomain, string>,
): string[] {
  const schema = assertSchemaName(schemas[migration.domain ?? 'public']);
  return migration.statements.map((statement) =>
    statement
      .replaceAll('{schemaLiteral}', `'${schema}'`)
      .replaceAll('{schema}', `"${schema}"`),
  );
}

export async function applyMigrations(
  pool: Pool,
  migrations: PocMigration[] = POC_MIGRATIONS,
  options: MigrationOptions | string = {},
): Promise<MigrationResult> {
  const resolved: MigrationOptions = typeof options === 'string' ? { lockKey: options } : options;
  const schemas = { ...defaultSchemas(), ...resolved.schemas };
  const ledgerSchema = assertSchemaName(resolved.ledgerSchema ?? 'public');
  const lockKey = resolved.lockKey ?? 'fynx_poc_schema_migrations';

  const seen = new Set<string>();
  for (const migration of migrations) {
    if (seen.has(migration.id)) throw new Error(`Duplicate POC migration id ${migration.id}`);
    seen.add(migration.id);
  }

  const client = await pool.connect();
  const applied: string[] = [];
  const alreadyApplied: string[] = [];
  let locked = false;
  try {
    await client.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [lockKey]);
    locked = true;

    // Schemas must exist before the ledger table can be created in one of them.
    const required = new Set<string>([ledgerSchema]);
    for (const migration of migrations) required.add(schemas[migration.domain ?? 'public']);
    for (const schema of required) {
      if (schema === 'public') continue;
      await client.query(`CREATE SCHEMA IF NOT EXISTS "${assertSchemaName(schema)}"`);
    }

    const ledgerTable = `"${ledgerSchema}".${MIGRATION_LEDGER_NAME}`;
    await client.query(
      `CREATE TABLE IF NOT EXISTS ${ledgerTable} (
         id text PRIMARY KEY,
         applied_at timestamptz NOT NULL DEFAULT now()
       )`,
    );

    for (const migration of migrations) {
      const existing = await client.query(
        `SELECT 1 FROM ${ledgerTable} WHERE id = $1`,
        [migration.id],
      );
      if (existing.rowCount === 1) {
        alreadyApplied.push(migration.id);
        continue;
      }
      await client.query('BEGIN');
      try {
        for (const statement of renderStatements(migration, schemas)) {
          await client.query(statement);
        }
        await client.query(`INSERT INTO ${ledgerTable} (id) VALUES ($1)`, [migration.id]);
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
),
         product_id text NOT NULL REFERENCES {schema}.listings (product_id),
         variant_id text NOT NULL REFERENCES {schema}.listing_variants (variant_id),
         quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 10),
         status text NOT NULL CHECK (status IN ('RESERVED', 'RELEASED', 'EXPIRED')),
         expires_at timestamptz NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now(),
         released_at timestamptz,
         UNIQUE (buyer_id, idempotency_key)
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_inventory_reservations_variant_expiry_idx
         ON {schema}.inventory_reservations (variant_id, expires_at)
         WHERE status = 'RESERVED'`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_inventory_reservations_buyer_idx
         ON {schema}.inventory_reservations (buyer_id, created_at DESC)`,
    ],
  },
];

const SOCIAL_JOURNEY_MIGRATIONS: PocMigration[] = [
  {
    id: '0008_social_journeys',
    statements: [
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_media_assets (
         asset_id text PRIMARY KEY,
         owner_id text NOT NULL,
         media_type text NOT NULL CHECK (media_type IN ('image', 'video')),
         byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 26214400),
         checksum text NOT NULL CHECK (checksum ~ '^[0-9a-f]{64}$'),
         status text NOT NULL CHECK (status IN ('pending', 'uploaded', 'failed')),
         created_at timestamptz NOT NULL DEFAULT now(),
         updated_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_media_assets_owner_idx
         ON {schema}.fynx_poc_media_assets (owner_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_posts (
         post_id text PRIMARY KEY,
         author_id text NOT NULL,
         body text NOT NULL CHECK (length(trim(body)) > 0),
         status text NOT NULL CHECK (status IN ('published')),
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_posts_author_idx
         ON {schema}.fynx_poc_posts (author_id, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_post_media (
         post_id text NOT NULL REFERENCES {schema}.fynx_poc_posts (post_id) ON DELETE CASCADE,
         asset_id text NOT NULL REFERENCES {schema}.fynx_poc_media_assets (asset_id),
         position integer NOT NULL CHECK (position >= 0),
         PRIMARY KEY (post_id, asset_id)
       )`,
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_notifications (
         notification_id text PRIMARY KEY,
         recipient_id text NOT NULL,
         target_type text NOT NULL,
         target_id text NOT NULL,
         created_at timestamptz NOT NULL DEFAULT now()
       )`,
      `CREATE INDEX IF NOT EXISTS fynx_poc_notifications_recipient_idx
         ON {schema}.fynx_poc_notifications (recipient_id, created_at DESC)`,
      // One row per (principal, scope, key). The stored request hash lets a
      // replay return the original resource while a reused key with a different
      // payload is rejected instead of silently overwriting.
      `CREATE TABLE IF NOT EXISTS {schema}.fynx_poc_idempotency (
         principal_id text NOT NULL,
         scope text NOT NULL,
         idem_key text NOT NULL,
         request_hash text NOT NULL,
         resource_id text,
         created_at timestamptz NOT NULL DEFAULT now(),
         PRIMARY KEY (principal_id, scope, idem_key)
       )`,
    ],
  },
];

export const SESSION_MIGRATION_SET = SESSION_MIGRATIONS;
export const AUTHORIZATION_MIGRATION_SET = AUTHORIZATION_MIGRATIONS;
export const WEBHOOK_MIGRATION_SET = WEBHOOK_MIGRATIONS;
export const MESSAGING_MIGRATION_SET = MESSAGING_MIGRATIONS;
export const LEDGER_MIGRATION_SET = LEDGER_MIGRATIONS;
export const MARKETPLACE_MIGRATION_SET = MARKETPLACE_MIGRATIONS;
export const SOCIAL_JOURNEY_MIGRATION_SET = SOCIAL_JOURNEY_MIGRATIONS;

/** Complete ordered POC schema, applied at API/worker startup. */
export const POC_MIGRATIONS: PocMigration[] = [
  ...SESSION_MIGRATIONS,
  ...AUTHORIZATION_MIGRATIONS,
  ...WEBHOOK_MIGRATIONS,
  ...MESSAGING_MIGRATIONS,
  ...LEDGER_MIGRATIONS,
  ...MARKETPLACE_MIGRATIONS,
  ...SOCIAL_JOURNEY_MIGRATIONS,
];

export const MIGRATION_LEDGER_TABLE = 'public.fynx_poc_schema_migrations';
const MIGRATION_LEDGER_NAME = 'fynx_poc_schema_migrations';

export type MigrationResult = { applied: string[]; alreadyApplied: string[] };

export type MigrationOptions = {
  /** Overrides the target schema for one or more domains (isolated tests). */
  schemas?: Partial<Record<MigrationDomain, string>>;
  /** Schema holding the migration ledger. Defaults to `public`. */
  ledgerSchema?: string;
  /** Advisory lock name; serializes concurrent startup. */
  lockKey?: string;
};

const SCHEMA_NAME = /^[a-z_][a-z0-9_]{0,47}$/;

export function defaultSchemas(env: NodeJS.ProcessEnv = process.env): Record<MigrationDomain, string> {
  return {
    public: 'public',
    messaging: env.POC_MESSAGING_SCHEMA ?? 'fynx_poc_messaging',
    ledger: env.POC_LEDGER_SCHEMA ?? 'fynx_poc_ledger',
    marketplace: env.POC_MARKETPLACE_SCHEMA ?? 'fynx_poc_marketplace',
  };
}

function assertSchemaName(name: string): string {
  if (!SCHEMA_NAME.test(name)) {
    throw new Error('Invalid isolated POC schema name');
  }
  return name;
}

/** Renders a migration's statements for the resolved schema set. */
export function renderStatements(
  migration: PocMigration,
  schemas: Record<MigrationDomain, string>,
): string[] {
  const schema = assertSchemaName(schemas[migration.domain ?? 'public']);
  return migration.statements.map((statement) =>
    statement
      .replaceAll('{schemaLiteral}', `'${schema}'`)
      .replaceAll('{schema}', `"${schema}"`),
  );
}

export async function applyMigrations(
  pool: Pool,
  migrations: PocMigration[] = POC_MIGRATIONS,
  options: MigrationOptions | string = {},
): Promise<MigrationResult> {
  const resolved: MigrationOptions = typeof options === 'string' ? { lockKey: options } : options;
  const schemas = { ...defaultSchemas(), ...resolved.schemas };
  const ledgerSchema = assertSchemaName(resolved.ledgerSchema ?? 'public');
  const lockKey = resolved.lockKey ?? 'fynx_poc_schema_migrations';

  const seen = new Set<string>();
  for (const migration of migrations) {
    if (seen.has(migration.id)) throw new Error(`Duplicate POC migration id ${migration.id}`);
    seen.add(migration.id);
  }

  const client = await pool.connect();
  const applied: string[] = [];
  const alreadyApplied: string[] = [];
  let locked = false;
  try {
    await client.query('SELECT pg_advisory_lock(hashtextextended($1, 0))', [lockKey]);
    locked = true;

    // Schemas must exist before the ledger table can be created in one of them.
    const required = new Set<string>([ledgerSchema]);
    for (const migration of migrations) required.add(schemas[migration.domain ?? 'public']);
    for (const schema of required) {
      if (schema === 'public') continue;
      await client.query(`CREATE SCHEMA IF NOT EXISTS "${assertSchemaName(schema)}"`);
    }

    const ledgerTable = `"${ledgerSchema}".${MIGRATION_LEDGER_NAME}`;
    await client.query(
      `CREATE TABLE IF NOT EXISTS ${ledgerTable} (
         id text PRIMARY KEY,
         applied_at timestamptz NOT NULL DEFAULT now()
       )`,
    );

    for (const migration of migrations) {
      const existing = await client.query(
        `SELECT 1 FROM ${ledgerTable} WHERE id = $1`,
        [migration.id],
      );
      if (existing.rowCount === 1) {
        alreadyApplied.push(migration.id);
        continue;
      }
      await client.query('BEGIN');
      try {
        for (const statement of renderStatements(migration, schemas)) {
          await client.query(statement);
        }
        await client.query(`INSERT INTO ${ledgerTable} (id) VALUES ($1)`, [migration.id]);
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

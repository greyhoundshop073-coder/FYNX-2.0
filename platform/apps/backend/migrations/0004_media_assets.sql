-- 0004_media_assets.sql
-- PostgreSQL owns media authorization/lifecycle metadata; binary objects use
-- one already-existing provider selected only after P2-000 verification.
CREATE TABLE IF NOT EXISTS media_assets (
 id uuid PRIMARY KEY,
 owner_user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE RESTRICT,
 storage_provider text NOT NULL CHECK (storage_provider IN ('cloudflare-r2','neon-object-storage')),
 object_key text NOT NULL UNIQUE,
 purpose text NOT NULL CHECK (purpose IN ('avatar','profile_cover','feed_post','message_attachment','marketplace_listing','business_profile','support_attachment')),
 media_kind text NOT NULL CHECK (media_kind IN ('image','video','audio')),
 content_type text NOT NULL,
 declared_size_bytes bigint NOT NULL CHECK (declared_size_bytes > 0),
 size_bytes bigint CHECK (size_bytes > 0),
 checksum_sha256 char(64),
 status text NOT NULL DEFAULT 'upload_pending' CHECK (status IN ('upload_pending','uploaded','processing','ready','rejected','failed','delete_pending','deleted','expired')),
 upload_expires_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 deleted_at timestamptz,
 CHECK (status NOT IN ('uploaded','processing','ready') OR size_bytes IS NOT NULL),
 CHECK ((status = 'deleted') = (deleted_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS media_assets_owner_created_idx ON media_assets(owner_user_id,created_at DESC) WHERE status <> 'deleted';
CREATE INDEX IF NOT EXISTS media_assets_lifecycle_idx ON media_assets(status,updated_at) WHERE status IN ('upload_pending','uploaded','processing','delete_pending');

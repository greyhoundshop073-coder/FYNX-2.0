-- P2-005 media lifecycle/retention columns and P2-007 notification device tokens.
-- Additive only; safe to re-run.

ALTER TABLE media_assets
  ADD COLUMN IF NOT EXISTS retention_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS storage_cleanup_pending boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS media_assets_expiry_idx
  ON media_assets (upload_expires_at)
  WHERE status = 'upload_pending';

CREATE INDEX IF NOT EXISTS media_assets_retention_idx
  ON media_assets (retention_expires_at)
  WHERE status = 'ready';

CREATE INDEX IF NOT EXISTS media_assets_cleanup_idx
  ON media_assets (updated_at)
  WHERE storage_cleanup_pending = true;

-- P2-007: registered push devices. Only the SHA-256 hash of the provider token is
-- indexed for lookup; the raw token is stored only while the device is active and
-- cleared on revocation. Tokens are never returned by API responses.
CREATE TABLE IF NOT EXISTS notification_device_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  token_sha256 char(64) NOT NULL UNIQUE,
  device_token text,
  device_label text,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS notification_device_tokens_user_idx
  ON notification_device_tokens (user_id)
  WHERE revoked_at IS NULL;

-- P2-008: account deletion request state, recorded separately so the deletion
-- workflow is explicit and auditable rather than a bare flag on the account row.
CREATE TABLE IF NOT EXISTS identity_deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('requested', 'cancelled', 'completed')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  scheduled_for timestamptz NOT NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS identity_deletion_requests_active_idx
  ON identity_deletion_requests (user_id)
  WHERE status = 'requested';

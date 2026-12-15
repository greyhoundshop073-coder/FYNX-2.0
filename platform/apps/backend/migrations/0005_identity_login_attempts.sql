-- 0005_identity_login_attempts.sql
-- FYNX-P2-004: privacy-safe, cross-process failed-login cooldown state.
-- Only HMAC digests of normalized identifiers are stored; never raw emails.

CREATE TABLE IF NOT EXISTS identity_login_attempts (
  identifier_hash  char(64) PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  blocked_until timestamptz,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS identity_login_attempts_expiry_idx
  ON identity_login_attempts (expires_at);

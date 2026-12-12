-- 0010_identity_registration_attempts.sql
-- FYNX-P2-008: atomic, cross-instance registration throttling.
-- Only keyed HMAC pseudonyms are stored; raw email addresses are never persisted.

CREATE TABLE IF NOT EXISTS identity_registration_attempts (
  identifier_hash char(64) PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  registration_attempts integer NOT NULL DEFAULT 0 CHECK (registration_attempts >= 0),
  blocked_until timestamptz,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS identity_registration_attempts_expiry_idx
  ON identity_registration_attempts (expires_at);

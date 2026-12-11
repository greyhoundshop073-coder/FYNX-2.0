-- 0003_identity_sessions.sql
-- FYNX-P2-004: minimal account identity and opaque, revocable server-side sessions.
-- Passwords are never stored in plaintext. Session bearer values are never stored;
-- only SHA-256 digests are persisted. PostgreSQL remains the source of truth.

CREATE TABLE IF NOT EXISTS identity_users (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email             text NOT NULL,
  email_normalized  text NOT NULL UNIQUE,
  password_hash     text NOT NULL,
  role              text NOT NULL DEFAULT 'member'
                      CHECK (role IN ('member', 'support', 'admin')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  last_login_at     timestamptz
);

CREATE TABLE IF NOT EXISTS identity_sessions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  token_hash   char(64) NOT NULL UNIQUE,
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT identity_session_expiry_valid CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS identity_sessions_user_active_idx
  ON identity_sessions (user_id, expires_at DESC)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS identity_audit_events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES identity_users(id) ON DELETE SET NULL,
  event_type    text NOT NULL CHECK (event_type IN (
    'identity.registered', 'identity.login_succeeded', 'identity.session_revoked'
  )),
  request_id    text,
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS identity_audit_events_user_created_idx
  ON identity_audit_events (actor_user_id, created_at DESC);

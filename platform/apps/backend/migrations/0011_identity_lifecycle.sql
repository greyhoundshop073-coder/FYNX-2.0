-- 0011_identity_lifecycle.sql
-- FYNX-P2-004 follow-up: email verification and recovery tokens, device/session
-- metadata, privileged role changes with step-up, and MFA factor foundations.
-- Only SHA-256 digests of bearer/action tokens are stored, never raw values.

ALTER TABLE identity_users ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
ALTER TABLE identity_sessions ADD COLUMN IF NOT EXISTS device_label varchar(120);
ALTER TABLE identity_sessions ADD COLUMN IF NOT EXISTS rotated_at timestamptz;

ALTER TABLE identity_audit_events DROP CONSTRAINT IF EXISTS identity_audit_events_event_type_check;
ALTER TABLE identity_audit_events ADD CONSTRAINT identity_audit_events_event_type_check CHECK (event_type IN (
  'identity.registered', 'identity.login_succeeded', 'identity.session_revoked',
  'identity.session_rotated', 'identity.sessions_revoked',
  'identity.email_verification_requested', 'identity.email_verified',
  'identity.recovery_requested', 'identity.recovery_completed',
  'identity.role_change_rejected', 'identity.role_changed',
  'identity.mfa_enrolled', 'identity.mfa_revoked',
  'identity.step_up_issued', 'identity.step_up_consumed'
));

CREATE TABLE IF NOT EXISTS identity_action_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('email_verification', 'password_recovery')),
  token_hash char(64) NOT NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT identity_action_tokens_expiry_valid CHECK (expires_at > created_at),
  CONSTRAINT identity_action_tokens_consumed_valid CHECK (consumed_at IS NULL OR consumed_at >= created_at)
);

CREATE INDEX IF NOT EXISTS identity_action_tokens_user_purpose_idx
  ON identity_action_tokens (user_id, purpose, created_at DESC);

CREATE TABLE IF NOT EXISTS identity_action_attempts (
  scope text NOT NULL CHECK (scope IN ('email_verification', 'password_recovery')),
  identifier_hash char(64) NOT NULL CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
  request_attempts integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (scope, identifier_hash)
);

CREATE INDEX IF NOT EXISTS identity_action_attempts_expiry_idx
  ON identity_action_attempts (expires_at);

CREATE TABLE IF NOT EXISTS identity_mfa_factors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  factor_type text NOT NULL CHECK (factor_type IN ('totp', 'passkey')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked')),
  label varchar(80),
  secret_ciphertext text,
  created_at timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT identity_mfa_factors_secret_required
    CHECK (status = 'revoked' OR factor_type = 'passkey' OR secret_ciphertext IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS identity_mfa_factors_live_per_type_idx
  ON identity_mfa_factors (user_id, factor_type)
  WHERE status IN ('pending', 'active');

CREATE TABLE IF NOT EXISTS identity_step_up_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES identity_sessions(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('role_change', 'mfa_manage', 'account_delete')),
  challenge_hash char(64) NOT NULL UNIQUE CHECK (challenge_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT identity_step_up_expiry_valid CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS identity_step_up_user_idx
  ON identity_step_up_challenges (user_id, created_at DESC);

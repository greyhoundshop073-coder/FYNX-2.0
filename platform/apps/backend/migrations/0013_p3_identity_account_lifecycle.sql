-- 0013_p3_identity_account_lifecycle.sql
-- FYNX-P3-001: account lifecycle hardening for deletion confirmation,
-- re-authentication, retention holds and auditable completion.
-- Additive and forward-only.

ALTER TABLE identity_users
  ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'active'
    CHECK (account_status IN ('active', 'deletion_pending', 'deleted')),
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS retention_hold boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS retention_reason varchar(240);

ALTER TABLE identity_deletion_requests
  ADD COLUMN IF NOT EXISTS confirmation_method text NOT NULL DEFAULT 'password'
    CHECK (confirmation_method IN ('password', 'step_up')),
  ADD COLUMN IF NOT EXISTS confirmed_at timestamptz,
  ADD COLUMN IF NOT EXISTS retention_hold boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS retention_reason varchar(240),
  ADD COLUMN IF NOT EXISTS completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS propagation_status jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS identity_deletion_requests_due_idx
  ON identity_deletion_requests (scheduled_for)
  WHERE status = 'requested';

ALTER TABLE identity_action_attempts DROP CONSTRAINT IF EXISTS identity_action_attempts_scope_check;
ALTER TABLE identity_action_attempts ADD CONSTRAINT identity_action_attempts_scope_check
  CHECK (scope IN ('email_verification', 'password_recovery', 'account_deletion'));

ALTER TABLE identity_audit_events DROP CONSTRAINT IF EXISTS identity_audit_events_event_type_check;
ALTER TABLE identity_audit_events ADD CONSTRAINT identity_audit_events_event_type_check CHECK (event_type IN (
  'identity.registered', 'identity.login_succeeded', 'identity.session_revoked',
  'identity.session_rotated', 'identity.sessions_revoked',
  'identity.email_verification_requested', 'identity.email_verified',
  'identity.recovery_requested', 'identity.recovery_completed',
  'identity.role_change_rejected', 'identity.role_changed',
  'identity.mfa_enrolled', 'identity.mfa_revoked',
  'identity.step_up_issued', 'identity.step_up_consumed',
  'identity.account_deletion_requested', 'identity.account_deletion_cancelled',
  'identity.account_deletion_completed', 'identity.account_deletion_blocked'
));

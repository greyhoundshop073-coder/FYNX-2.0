-- P3 moderation accountability and appeals. Additive and forward-only.
-- Reviewer identifiers are retained without foreign-key deletion so decisions remain auditable.

ALTER TABLE content_reports ADD COLUMN IF NOT EXISTS reviewed_by uuid;
ALTER TABLE content_reports ADD COLUMN IF NOT EXISTS review_reason varchar(500);

CREATE TABLE IF NOT EXISTS content_moderation_audit (
  id uuid PRIMARY KEY,
  report_id uuid NOT NULL REFERENCES content_reports(id) ON DELETE CASCADE,
  appeal_id uuid,
  moderator_id uuid NOT NULL,
  decision varchar(32) NOT NULL,
  reason varchar(500) NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_moderation_audit_decision_valid CHECK (
    decision IN ('reviewed', 'dismissed', 'remove', 'appeal_under_review', 'appeal_upheld', 'appeal_overturned', 'appeal_dismissed')
  ),
  CONSTRAINT content_moderation_audit_reason_present CHECK (length(btrim(reason)) > 0)
);
CREATE INDEX IF NOT EXISTS content_moderation_audit_report_idx
  ON content_moderation_audit (report_id, decided_at DESC);
CREATE INDEX IF NOT EXISTS content_moderation_audit_decided_idx
  ON content_moderation_audit (decided_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS content_moderation_appeals (
  id uuid PRIMARY KEY,
  report_id uuid NOT NULL REFERENCES content_reports(id) ON DELETE CASCADE,
  appellant_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  statement varchar(1000) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'submitted',
  resolution varchar(500),
  reviewer_id uuid,
  resolved_by uuid,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_moderation_appeals_status_valid CHECK (
    status IN ('submitted', 'under_review', 'upheld', 'overturned', 'dismissed')
  ),
  CONSTRAINT content_moderation_appeals_statement_present CHECK (length(btrim(statement)) > 0),
  CONSTRAINT content_moderation_appeals_resolution_shape CHECK (
    (status IN ('submitted', 'under_review') AND resolved_at IS NULL AND resolved_by IS NULL AND resolution IS NULL)
    OR
    (status IN ('upheld', 'overturned', 'dismissed') AND resolved_at IS NOT NULL AND resolved_by IS NOT NULL AND resolution IS NOT NULL)
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS content_moderation_appeals_active_uq
  ON content_moderation_appeals (report_id, appellant_id) WHERE status IN ('submitted', 'under_review');
CREATE INDEX IF NOT EXISTS content_moderation_appeals_queue_idx
  ON content_moderation_appeals (status, created_at ASC);

ALTER TABLE content_moderation_audit
  ADD CONSTRAINT content_moderation_audit_appeal_fk
  FOREIGN KEY (appeal_id) REFERENCES content_moderation_appeals(id) ON DELETE CASCADE;

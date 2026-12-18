-- P3 safety baseline: retain explicit, versioned acceptance of both required policies.
-- The application fails closed until the approved policy URLs, moderation response
-- owner, support contact, escalation process and verified abuse controls are configured.
CREATE TABLE IF NOT EXISTS content_policy_acceptances (
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  policy_version varchar(80) NOT NULL,
  terms_accepted_at timestamptz NOT NULL,
  community_standards_accepted_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, policy_version),
  CONSTRAINT content_policy_acceptances_version_nonempty CHECK (length(trim(policy_version)) > 0)
);
CREATE INDEX IF NOT EXISTS content_policy_acceptances_user_idx
  ON content_policy_acceptances (user_id, policy_version);

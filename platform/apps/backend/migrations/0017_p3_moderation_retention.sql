-- Preserve moderation case history when a user deletes their account.
-- Personal free text and reporter/appellant identity are redacted, while the case
-- and immutable moderator decisions remain available for safety/audit purposes.

ALTER TABLE content_reports
  ALTER COLUMN reporter_id DROP NOT NULL;
ALTER TABLE content_reports
  DROP CONSTRAINT IF EXISTS content_reports_reporter_id_fkey;
ALTER TABLE content_reports
  ADD CONSTRAINT content_reports_reporter_id_fkey
  FOREIGN KEY (reporter_id) REFERENCES identity_users(id) ON DELETE SET NULL;

ALTER TABLE content_moderation_appeals
  ALTER COLUMN appellant_id DROP NOT NULL;
ALTER TABLE content_moderation_appeals
  DROP CONSTRAINT IF EXISTS content_moderation_appeals_appellant_id_fkey;
ALTER TABLE content_moderation_appeals
  ADD CONSTRAINT content_moderation_appeals_appellant_id_fkey
  FOREIGN KEY (appellant_id) REFERENCES identity_users(id) ON DELETE SET NULL;

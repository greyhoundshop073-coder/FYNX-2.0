-- P3 profile reporting extends the existing moderation case lifecycle.
-- Profile removal is a visibility/discoverability action; identity and audit rows are retained.
ALTER TABLE content_reports DROP CONSTRAINT IF EXISTS content_reports_target_kind_valid;
ALTER TABLE content_reports
  ADD CONSTRAINT content_reports_target_kind_valid
  CHECK (target_kind IN ('post', 'comment', 'story', 'group', 'profile'));

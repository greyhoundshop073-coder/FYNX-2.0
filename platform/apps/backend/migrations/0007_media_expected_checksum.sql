-- 0007_media_expected_checksum.sql
-- New uploads bind the intent to a client digest and verify the provider's
-- independently reported SHA-256 checksum before entering the uploaded state.
ALTER TABLE media_assets
  ADD COLUMN expected_checksum_sha256 char(64);

UPDATE media_assets
SET expected_checksum_sha256 = lower(checksum_sha256)
WHERE checksum_sha256 ~ '^[0-9A-Fa-f]{64}$';

-- Existing pending intents predate this contract. Expire them before enforcing
-- the invariant; clients can request a fresh intent with a digest.
UPDATE media_assets
SET status = 'expired', updated_at = now()
WHERE status = 'upload_pending' AND expected_checksum_sha256 IS NULL;

ALTER TABLE media_assets
  ADD CONSTRAINT media_assets_expected_checksum_format
  CHECK (
    expected_checksum_sha256 IS NULL
    OR expected_checksum_sha256 ~ '^[0-9a-f]{64}$'
  );

ALTER TABLE media_assets
  ADD CONSTRAINT media_assets_pending_checksum_required
  CHECK (status <> 'upload_pending' OR expected_checksum_sha256 IS NOT NULL);

-- 0009_notification_records.sql
-- Recipient-owned in-app records and idempotent transactional-outbox consumer receipts.
-- Notification rows store references and fixed types only, never message bodies or prices.

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN (
    'message.received', 'message.mention', 'social.reply', 'social.reaction',
    'marketplace.order.updated', 'marketplace.listing.updated',
    'security.sign_in', 'account.updated', 'ai.task.completed'
  )),
  category text NOT NULL CHECK (category IN (
    'messages', 'social', 'marketplace', 'orders', 'security', 'account', 'financial', 'product_updates'
  )),
  actor_user_id uuid REFERENCES identity_users(id) ON DELETE SET NULL,
  target_type text NOT NULL CHECK (target_type IN (
    'profile', 'post', 'video', 'conversation', 'group', 'listing', 'order', 'shop', 'account', 'ai_task'
  )),
  target_id varchar(128) NOT NULL CHECK (length(target_id) BETWEEN 1 AND 128),
  dedupe_key_sha256 char(64) NOT NULL CHECK (dedupe_key_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  CONSTRAINT notifications_read_after_create CHECK (read_at IS NULL OR read_at >= created_at),
  CONSTRAINT notifications_dedupe_per_recipient UNIQUE (recipient_user_id, dedupe_key_sha256)
);

CREATE INDEX notifications_recipient_created_idx
  ON notifications(recipient_user_id, created_at DESC, id DESC);
CREATE INDEX notifications_recipient_unread_idx
  ON notifications(recipient_user_id, created_at DESC, id DESC)
  WHERE read_at IS NULL;

CREATE TABLE notification_event_receipts (
  event_id uuid PRIMARY KEY,
  outcome text NOT NULL CHECK (outcome IN ('created', 'suppressed', 'duplicate')),
  processed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notification_event_receipts_processed_idx
  ON notification_event_receipts(processed_at);

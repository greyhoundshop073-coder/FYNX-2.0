-- Authenticated group conversations with per-member unread watermarks.
ALTER TABLE content_group_members
  ADD COLUMN IF NOT EXISTS messages_last_read_at timestamptz;

UPDATE content_group_members
   SET messages_last_read_at = joined_at
 WHERE messages_last_read_at IS NULL;

ALTER TABLE content_group_members
  ALTER COLUMN messages_last_read_at SET DEFAULT now(),
  ALTER COLUMN messages_last_read_at SET NOT NULL;

CREATE TABLE content_group_messages (
  id uuid PRIMARY KEY,
  group_id uuid NOT NULL REFERENCES content_groups(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  client_message_id uuid NOT NULL,
  body varchar(4000) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_group_messages_body_valid CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  CONSTRAINT content_group_messages_idempotency_unique UNIQUE (sender_user_id, client_message_id)
);

CREATE INDEX content_group_messages_group_created_idx
  ON content_group_messages (group_id, created_at DESC, id DESC);
CREATE INDEX content_group_messages_sender_created_idx
  ON content_group_messages (sender_user_id, created_at DESC);

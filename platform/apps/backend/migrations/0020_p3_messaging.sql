-- P3-008: persistent direct-message conversation storage.
-- The aggregate can support group conversations in a later P3-008 slice.
CREATE TABLE messaging_conversations (
  id uuid PRIMARY KEY,
  kind varchar(12) NOT NULL DEFAULT 'direct',
  created_by uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  direct_key varchar(73),
  title varchar(80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT messaging_conversations_kind_valid CHECK (kind IN ('direct', 'group')),
  CONSTRAINT messaging_conversations_shape_valid CHECK (
    (kind = 'direct' AND direct_key IS NOT NULL AND title IS NULL) OR
    (kind = 'group' AND direct_key IS NULL AND title IS NOT NULL)
  )
);
CREATE UNIQUE INDEX messaging_conversations_direct_key_uq ON messaging_conversations (direct_key) WHERE direct_key IS NOT NULL;
CREATE INDEX messaging_conversations_created_idx ON messaging_conversations (created_at DESC, id DESC);

CREATE TABLE messaging_participants (
  conversation_id uuid NOT NULL REFERENCES messaging_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  role varchar(12) NOT NULL DEFAULT 'member',
  participant_state varchar(16) NOT NULL DEFAULT 'active',
  joined_at timestamptz NOT NULL DEFAULT now(),
  last_read_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id),
  CONSTRAINT messaging_participants_role_valid CHECK (role IN ('owner', 'member')),
  CONSTRAINT messaging_participants_state_valid CHECK (participant_state IN ('active', 'requested', 'declined', 'left'))
);
CREATE INDEX messaging_participants_user_state_idx ON messaging_participants (user_id, participant_state, updated_at DESC);

CREATE TABLE messaging_messages (
  id uuid PRIMARY KEY,
  conversation_id uuid NOT NULL,
  sender_user_id uuid NOT NULL,
  kind varchar(12) NOT NULL DEFAULT 'text',
  body varchar(4000) NOT NULL,
  client_message_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  edited_at timestamptz,
  deleted_at timestamptz,
  CONSTRAINT messaging_messages_kind_valid CHECK (kind IN ('text')),
  CONSTRAINT messaging_messages_body_valid CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  CONSTRAINT messaging_messages_sender_participant_fk FOREIGN KEY (conversation_id, sender_user_id) REFERENCES messaging_participants (conversation_id, user_id) ON DELETE CASCADE,
  CONSTRAINT messaging_messages_client_id_unique UNIQUE (sender_user_id, client_message_id)
);
CREATE INDEX messaging_messages_conversation_created_idx ON messaging_messages (conversation_id, created_at DESC, id DESC);
CREATE INDEX messaging_messages_sender_created_idx ON messaging_messages (sender_user_id, created_at DESC);

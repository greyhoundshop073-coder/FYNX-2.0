-- P3-002: Profiles and social relationships. Additive, reversible by dropping
-- the tables below. No existing identity or media columns are modified.

CREATE TABLE IF NOT EXISTS profiles (
  user_id uuid PRIMARY KEY REFERENCES identity_users(id) ON DELETE CASCADE,
  username varchar(30) NOT NULL UNIQUE,
  display_name varchar(60) NOT NULL,
  account_type varchar(16) NOT NULL DEFAULT 'personal',
  bio varchar(300) NOT NULL DEFAULT '',
  avatar_media_id uuid,
  business_category varchar(60),
  business_email varchar(254),
  business_phone varchar(32),
  location varchar(80) NOT NULL DEFAULT '',
  website varchar(200),
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  visibility varchar(16) NOT NULL DEFAULT 'public',
  discoverable boolean NOT NULL DEFAULT true,
  message_policy varchar(24) NOT NULL DEFAULT 'everyone',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_username_format CHECK (username ~ '^[a-z0-9._]{3,30}$'),
  CONSTRAINT profiles_account_type_valid CHECK (account_type IN ('personal', 'business')),
  CONSTRAINT profiles_visibility_valid CHECK (visibility IN ('public', 'private')),
  CONSTRAINT profiles_message_policy_valid CHECK (message_policy IN ('everyone', 'people_you_follow', 'no_one')),
  CONSTRAINT profiles_business_category_required CHECK (
    account_type <> 'business' OR (business_category IS NOT NULL AND length(btrim(business_category)) > 0)
  ),
  CONSTRAINT profiles_links_array CHECK (jsonb_typeof(links) = 'array')
);

CREATE TABLE IF NOT EXISTS profile_follows (
  follower_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  status varchar(16) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  PRIMARY KEY (follower_id, following_id),
  CONSTRAINT profile_follows_not_self CHECK (follower_id <> following_id),
  CONSTRAINT profile_follows_status_valid CHECK (status IN ('active', 'pending'))
);
CREATE INDEX IF NOT EXISTS profile_follows_following_active_idx
  ON profile_follows (following_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS profile_blocks (
  blocker_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT profile_blocks_not_self CHECK (blocker_id <> blocked_id)
);
CREATE INDEX IF NOT EXISTS profile_blocks_blocked_idx ON profile_blocks (blocked_id);

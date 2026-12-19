-- P3-003 to P3-006: feed, stories, communities, drafts and media-gated
-- publishing. Additive and forward-only; all timestamps are server-owned.

CREATE TABLE IF NOT EXISTS content_groups (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  name varchar(80) NOT NULL,
  description varchar(500) NOT NULL DEFAULT '',
  visibility varchar(16) NOT NULL DEFAULT 'public',
  join_policy varchar(16) NOT NULL DEFAULT 'open',
  status varchar(16) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_groups_visibility_valid CHECK (visibility IN ('public', 'private')),
  CONSTRAINT content_groups_join_policy_valid CHECK (join_policy IN ('open', 'request', 'invite')),
  CONSTRAINT content_groups_status_valid CHECK (status IN ('active', 'removed', 'suspended'))
);
CREATE INDEX IF NOT EXISTS content_groups_discovery_idx ON content_groups (visibility, status, created_at DESC);

CREATE TABLE IF NOT EXISTS content_group_members (
  group_id uuid NOT NULL REFERENCES content_groups(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  role varchar(16) NOT NULL DEFAULT 'member',
  status varchar(16) NOT NULL DEFAULT 'active',
  joined_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, user_id),
  CONSTRAINT content_group_members_role_valid CHECK (role IN ('owner', 'moderator', 'member')),
  CONSTRAINT content_group_members_status_valid CHECK (status IN ('active', 'banned'))
);
CREATE INDEX IF NOT EXISTS content_group_members_user_idx ON content_group_members (user_id, status);

CREATE TABLE IF NOT EXISTS content_group_invitations (
  id uuid PRIMARY KEY,
  group_id uuid NOT NULL REFERENCES content_groups(id) ON DELETE CASCADE,
  inviter_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  invitee_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  status varchar(16) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CONSTRAINT content_group_invitations_status_valid CHECK (status IN ('pending', 'accepted', 'declined', 'revoked')),
  CONSTRAINT content_group_invitations_not_self CHECK (inviter_id <> invitee_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS content_group_invitations_pending_uq
  ON content_group_invitations (group_id, invitee_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS content_group_join_requests (
  id uuid PRIMARY KEY,
  group_id uuid NOT NULL REFERENCES content_groups(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  status varchar(16) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CONSTRAINT content_group_join_requests_status_valid CHECK (status IN ('pending', 'approved', 'rejected'))
);
CREATE UNIQUE INDEX IF NOT EXISTS content_group_join_requests_pending_uq
  ON content_group_join_requests (group_id, user_id) WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS content_stories (
  id uuid PRIMARY KEY,
  author_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  body varchar(200) NOT NULL DEFAULT '',
  visibility varchar(16) NOT NULL DEFAULT 'public',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CONSTRAINT content_stories_visibility_valid CHECK (visibility IN ('public', 'followers', 'private'))
);
CREATE INDEX IF NOT EXISTS content_stories_active_idx ON content_stories (author_id, expires_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS content_story_media (
  story_id uuid NOT NULL REFERENCES content_stories(id) ON DELETE CASCADE,
  media_id uuid NOT NULL,
  position integer NOT NULL,
  PRIMARY KEY (story_id, media_id),
  CONSTRAINT content_story_media_position_valid CHECK (position >= 0 AND position < 5)
);

CREATE TABLE IF NOT EXISTS content_story_views (
  story_id uuid NOT NULL REFERENCES content_stories(id) ON DELETE CASCADE,
  viewer_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (story_id, viewer_id)
);

CREATE TABLE IF NOT EXISTS content_story_replies (
  id uuid PRIMARY KEY,
  story_id uuid NOT NULL REFERENCES content_stories(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  body varchar(300) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_story_reactions (
  story_id uuid NOT NULL REFERENCES content_stories(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  kind varchar(16) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (story_id, user_id),
  CONSTRAINT content_story_reactions_kind_valid CHECK (kind IN ('like', 'love', 'haha', 'wow', 'sad', 'angry'))
);

CREATE TABLE IF NOT EXISTS content_posts (
  id uuid PRIMARY KEY,
  author_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  group_id uuid REFERENCES content_groups(id) ON DELETE SET NULL,
  source_draft_id uuid UNIQUE,
  body varchar(2000) NOT NULL DEFAULT '',
  visibility varchar(16) NOT NULL DEFAULT 'public',
  status varchar(16) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_posts_visibility_valid CHECK (visibility IN ('public', 'followers', 'private', 'group')),
  CONSTRAINT content_posts_group_required CHECK (
    (visibility = 'group' AND group_id IS NOT NULL) OR
    (visibility <> 'group' AND group_id IS NULL)
  ),
  CONSTRAINT content_posts_status_valid CHECK (status IN ('active', 'deleted', 'removed'))
);
CREATE INDEX IF NOT EXISTS content_posts_feed_idx ON content_posts (visibility, status, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS content_posts_author_idx ON content_posts (author_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS content_posts_group_idx ON content_posts (group_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS content_post_media (
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  media_id uuid NOT NULL,
  position integer NOT NULL,
  PRIMARY KEY (post_id, media_id),
  CONSTRAINT content_post_media_position_valid CHECK (position >= 0 AND position < 10)
);

CREATE TABLE IF NOT EXISTS content_post_hashtags (
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  hashtag varchar(50) NOT NULL,
  PRIMARY KEY (post_id, hashtag)
);
CREATE INDEX IF NOT EXISTS content_post_hashtags_tag_idx ON content_post_hashtags (hashtag, post_id);

CREATE TABLE IF NOT EXISTS content_post_mentions (
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  username varchar(30) NOT NULL,
  PRIMARY KEY (post_id, username)
);

CREATE TABLE IF NOT EXISTS content_post_comments (
  id uuid PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  body varchar(500) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_post_comments_status_valid CHECK (status IN ('active', 'deleted', 'removed'))
);
CREATE INDEX IF NOT EXISTS content_post_comments_idx ON content_post_comments (post_id, status, created_at ASC, id ASC);

CREATE TABLE IF NOT EXISTS content_post_reactions (
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  kind varchar(16) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id),
  CONSTRAINT content_post_reactions_kind_valid CHECK (kind IN ('like', 'love', 'haha', 'wow', 'sad', 'angry'))
);

CREATE TABLE IF NOT EXISTS content_post_saves (
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS content_post_shares (
  id uuid PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES content_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS content_post_shares_post_idx ON content_post_shares (post_id, created_at DESC);

CREATE TABLE IF NOT EXISTS content_drafts (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  client_key varchar(128),
  kind varchar(16) NOT NULL,
  body varchar(2000) NOT NULL DEFAULT '',
  visibility varchar(16) NOT NULL DEFAULT 'public',
  group_id uuid REFERENCES content_groups(id) ON DELETE SET NULL,
  media_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  status varchar(16) NOT NULL DEFAULT 'draft',
  published_entity_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_drafts_kind_valid CHECK (kind IN ('post', 'story')),
  CONSTRAINT content_drafts_visibility_valid CHECK (visibility IN ('public', 'followers', 'private', 'group')),
  CONSTRAINT content_drafts_status_valid CHECK (status IN ('draft', 'published', 'discarded')),
  CONSTRAINT content_drafts_media_array CHECK (jsonb_typeof(media_ids) = 'array')
);
CREATE UNIQUE INDEX IF NOT EXISTS content_drafts_client_key_uq
  ON content_drafts (owner_id, client_key) WHERE client_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS content_drafts_owner_idx ON content_drafts (owner_id, status, updated_at DESC);

CREATE TABLE IF NOT EXISTS content_reports (
  id uuid PRIMARY KEY,
  reporter_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  target_kind varchar(16) NOT NULL,
  target_id uuid NOT NULL,
  reason varchar(32) NOT NULL,
  details varchar(500) NOT NULL DEFAULT '',
  status varchar(16) NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  CONSTRAINT content_reports_target_kind_valid CHECK (target_kind IN ('post', 'comment', 'story', 'group')),
  CONSTRAINT content_reports_reason_valid CHECK (reason IN ('spam', 'harassment', 'hate', 'sexual', 'violence', 'misinformation', 'other')),
  CONSTRAINT content_reports_status_valid CHECK (status IN ('open', 'reviewed', 'dismissed'))
);
CREATE INDEX IF NOT EXISTS content_reports_status_idx ON content_reports (status, created_at DESC);

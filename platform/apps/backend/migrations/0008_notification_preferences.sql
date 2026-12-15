-- 0008_notification_preferences.sql
-- Device registration and FCM remain disabled until the existing Firebase project/configuration is verified.
CREATE TABLE notification_preferences (
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN (
    'messages', 'social', 'marketplace', 'orders', 'security', 'account', 'financial', 'product_updates'
  )),
  in_app_enabled boolean NOT NULL DEFAULT true,
  push_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, category),
  CONSTRAINT notification_required_in_app_categories
    CHECK (category NOT IN ('security', 'account', 'financial') OR in_app_enabled = true)
);
CREATE INDEX notification_preferences_push_enabled_idx
  ON notification_preferences(category, user_id) WHERE push_enabled = true;
CREATE TABLE notification_quiet_hours (
  user_id uuid PRIMARY KEY REFERENCES identity_users(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  start_local time without time zone,
  end_local time without time zone,
  time_zone text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notification_quiet_hours_schedule_valid CHECK (
    (enabled = false AND start_local IS NULL AND end_local IS NULL AND time_zone IS NULL)
    OR (enabled = true AND start_local IS NOT NULL AND end_local IS NOT NULL
      AND start_local <> end_local AND time_zone IS NOT NULL AND length(time_zone) BETWEEN 1 AND 64)
  )
);
CREATE TABLE notification_push_consent_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES identity_users(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('grant', 'withdraw')),
  policy_version text,
  source text NOT NULL CHECK (source IN ('user_settings')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notification_push_consent_version_required CHECK (action <> 'grant' OR policy_version IS NOT NULL)
);
CREATE INDEX notification_push_consent_latest_idx
  ON notification_push_consent_events(user_id, created_at DESC, id DESC);

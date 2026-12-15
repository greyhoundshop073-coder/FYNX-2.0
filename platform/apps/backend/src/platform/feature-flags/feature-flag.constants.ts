export const SUPPORTED_FEATURE_FLAGS = [
  'social_feed',
  'marketplace',
  'messaging',
  'ai_assistant',
  'notifications',
  'localization',
] as const;

export type FeatureFlag = (typeof SUPPORTED_FEATURE_FLAGS)[number];

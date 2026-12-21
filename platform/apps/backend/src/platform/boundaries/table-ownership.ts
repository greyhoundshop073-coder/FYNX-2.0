export const PLATFORM_OWNED_TABLES = ['outbox_messages','idempotency_keys','processed_events','schema_migrations'] as const;
export type PlatformOwnedTable = (typeof PLATFORM_OWNED_TABLES)[number];
export const TABLE_OWNERSHIP: Readonly<Record<string, readonly string[]>> = Object.freeze({
  platform: PLATFORM_OWNED_TABLES,
  identity: ['identity_users','identity_sessions','identity_audit_events','identity_login_attempts','identity_action_tokens','identity_action_attempts','identity_mfa_factors','identity_step_up_challenges','identity_deletion_requests'],
  media: ['media_assets'],
  notifications: ['notification_preferences','notification_quiet_hours','notification_push_consent_events','notification_device_tokens','notifications','notification_event_receipts'],
  profiles: ['profiles','profile_follows','profile_blocks'],
  content: ['content_groups','content_group_members','content_group_messages','content_group_invitations','content_group_join_requests','content_stories','content_story_media','content_story_views','content_story_replies','content_story_reactions','content_posts','content_post_media','content_post_hashtags','content_post_mentions','content_post_comments','content_post_reactions','content_post_saves','content_post_shares','content_drafts','content_reports','content_moderation_appeals','content_moderation_audit'],
  messaging: ['messaging_conversations','messaging_participants','messaging_messages'],
  marketplace: ['marketplace_shops','marketplace_products'],
});
const ALL_OWNED_TABLES: ReadonlySet<string> = new Set(Object.values(TABLE_OWNERSHIP).flat());
export function tablesReferencedIn(sql: string): string[] {
  const withoutComments = sql.replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ');
  const pattern = /\b(?:from|join|into|update)\s+(?:only\s+)?["']?([a-z_][a-z0-9_]*)["']?/gi;
  const found = new Set<string>();
  for (const match of withoutComments.matchAll(pattern)) {
    const table = match[1]; if (table === undefined) continue;
    const normalised = table.toLowerCase();
    if (normalised !== 'select' && normalised !== 'lateral') found.add(normalised);
  }
  return [...found].sort();
}
export interface TableAccessViolation { module: string; table: string; owner: string; }
export function findTableAccessViolations(module: string, sqlStatements: readonly string[]): TableAccessViolation[] {
  const owned = new Set(TABLE_OWNERSHIP[module] ?? []);
  const violations: TableAccessViolation[] = [];
  for (const sql of sqlStatements) for (const table of tablesReferencedIn(sql)) {
    if (owned.has(table)) continue;
    const owner = Object.entries(TABLE_OWNERSHIP).find(([, tables]) => tables.includes(table))?.[0];
    if (owner !== undefined) violations.push({ module, table, owner });
  }
  return violations;
}
export function isKnownTable(table: string): boolean { return ALL_OWNED_TABLES.has(table); }

import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { QueryResultRow } from 'pg';
import { DatabaseService, type TxContext } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import { MEDIA_READINESS, type MediaReadiness } from '../../platform/contracts/media-readiness';
import { getUgcPolicyConfiguration } from '../../platform/contracts/ugc-policy';
import { SOCIAL_ACCESS, type SocialAccess } from '../../platform/contracts/social-access';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC, NOTIFICATION_RECORD_REQUESTED_TOPIC, type NotificationRecordType } from '../../platform/events/platform-events';
import { OutboxService, type OutboxRecord } from '../../platform/outbox/outbox.service';
import {
  canManageGroup,
  canModerateContent,
  canOwnGroup,
  canViewContent,
  isStoryActive,
  isUuid,
  joinDisposition,
  normalizeGroupSearch,
  storyExpiresAt,
  validateCommentInput,
  validateDraftInput,
  validateDraftUpdateInput,
  validateGroupInput,
  validatePostInput,
  validateReactionKind,
  validateStoryInput,
  validateStoryReplyInput,
  type DraftInput,
  type GroupInput,
  type GroupJoinPolicy,
  type GroupRole,
  type GroupVisibility,
  type PostVisibility,
  type ReactionKind,
  type StoryVisibility,
} from './content-policy';

interface PostRow extends QueryResultRow {
  id: string;
  author_id: string;
  group_id: string | null;
  body: string;
  visibility: PostVisibility;
  status: string;
  created_at: Date | string;
  updated_at: Date | string;
  group_status?: string | null;
}

interface StoryRow extends QueryResultRow {
  id: string;
  author_id: string;
  body: string;
  visibility: StoryVisibility;
  expires_at: Date | string;
  deleted_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface GroupRow extends QueryResultRow {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  visibility: GroupVisibility;
  join_policy: GroupJoinPolicy;
  status: string;
  created_at: Date | string;
  updated_at: Date | string;
}

interface DraftRow extends QueryResultRow {
  id: string;
  owner_id: string;
  client_key: string | null;
  kind: 'post' | 'story';
  body: string;
  visibility: PostVisibility;
  group_id: string | null;
  media_ids: string[];
  status: 'draft' | 'published' | 'discarded';
  published_entity_id: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface VisibilitySets {
  readonly blocked: ReadonlySet<string>;
  readonly following: ReadonlySet<string>;
  readonly activeGroups: ReadonlySet<string>;
}

export interface ContentPage<T> {
  readonly items: readonly T[];
  readonly limit: number;
  readonly nextCursor?: string | null;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DomainError('VALIDATION_FAILED', 'A request body object is required.');
  }
  return value as Record<string, unknown>;
}

function uuidField(value: unknown, field: string): string {
  if (!isUuid(value)) throw new DomainError('VALIDATION_FAILED', `${field} must be a valid identifier.`);
  return value;
}

function boundedLimit(value: unknown, fallback = 20, maximum = 50): number {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new DomainError('VALIDATION_FAILED', `limit must be between 1 and ${maximum}.`);
  }
  return parsed;
}

function optionalUuid(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  return uuidField(value, field);
}

function parseStoredMedia(value: unknown): readonly string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new DomainError('INTERNAL', 'Stored draft media is invalid.');
  }
  return value;
}

function draftInputFromRow(row: DraftRow): DraftInput {
  return {
    kind: row.kind,
    body: row.body,
    visibility: row.visibility,
    groupId: row.group_id,
    mediaIds: parseStoredMedia(row.media_ids),
    clientKey: row.client_key,
  };
}

interface FeedCursor {
  readonly createdAt: string;
  readonly id: string;
}

function encodeFeedCursor(row: { readonly created_at: Date | string; readonly id: string }): string {
  return Buffer.from(JSON.stringify({ createdAt: iso(row.created_at), id: row.id }), 'utf8').toString('base64url');
}

function parseFeedCursor(raw: unknown): FeedCursor | null {
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw !== 'string') throw new DomainError('VALIDATION_FAILED', 'cursor is invalid.');
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('object');
    const createdAt = (parsed as Record<string, unknown>).createdAt;
    const id = (parsed as Record<string, unknown>).id;
    if (typeof createdAt !== 'string' || typeof id !== 'string' || !isUuid(id)) throw new Error('fields');
    const timestamp = new Date(createdAt);
    if (Number.isNaN(timestamp.getTime())) throw new Error('timestamp');
    return { createdAt: timestamp.toISOString(), id };
  } catch {
    throw new DomainError('VALIDATION_FAILED', 'cursor is invalid.');
  }
}

function boundedModerationText(value: unknown, field: string, maximum: number): string {
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', `${field} is required.`);
  const text = value.trim();
  if (text.length === 0 || text.length > maximum) {
    throw new DomainError('VALIDATION_FAILED', `${field} must be between 1 and ${maximum} characters.`);
  }
  return text;
}

@Injectable()
export class ContentService {
  constructor(
    private readonly database: DatabaseService,
    @Inject(SOCIAL_ACCESS) private readonly social: SocialAccess,
    @Inject(MEDIA_READINESS) private readonly media: MediaReadiness,
    private readonly outbox: OutboxService,
  ) {}

  private txn<T>(work: (tx: TxContext) => Promise<T>): Promise<T> {
    return this.database.withTransaction('content', work);
  }

  private appendNotification(
    tx: TxContext,
    recipientUserId: string,
    type: NotificationRecordType,
    actorUserId: string,
    targetId: string,
    dedupeKey: string,
  ): Promise<{ id: string | null; duplicate: boolean }> {
    if (recipientUserId === actorUserId) return Promise.resolve({ id: null, duplicate: true });
    return this.outbox.append(tx, {
      topic: NOTIFICATION_RECORD_REQUESTED_TOPIC,
      payload: { recipientUserId, type, actorUserId, targetId, dedupeKey },
      idempotencyKey: `notification:${type}:${recipientUserId}:${dedupeKey}`,
    });
  }

  private ugcPolicyConfiguration() {
    return getUgcPolicyConfiguration();
  }

  async getUgcPolicy(userId: string) {
    uuidField(userId, 'userId');
    const config = this.ugcPolicyConfiguration();
    if (!config.enabled) {
      return {
        enabled: false,
        accepted: false,
        policyVersion: null,
        termsUrl: null,
        communityStandardsUrl: null,
        supportContact: null,
        acceptedAt: null,
        message: 'UGC publishing is disabled until the approved policies and moderation response controls are configured.',
      };
    }
    const result = await this.txn((tx) =>
      tx.query<{ terms_accepted_at: Date | string; community_standards_accepted_at: Date | string }>(
        'SELECT terms_accepted_at, community_standards_accepted_at FROM content_policy_acceptances WHERE user_id = $1 AND policy_version = $2',
        [userId, config.policyVersion],
      ),
    );
    const row = result.rows[0];
    const accepted = Boolean(row?.terms_accepted_at && row?.community_standards_accepted_at);
    return {
      enabled: true,
      accepted,
      policyVersion: config.policyVersion,
      termsUrl: config.termsUrl,
      communityStandardsUrl: config.communityStandardsUrl,
      supportContact: config.supportContact,
      acceptedAt: accepted ? iso(row!.terms_accepted_at) : null,
      message: accepted ? null : 'Read and accept the current Terms of Use and Community Standards before creating or publishing content.',
    };
  }

  async acceptUgcPolicy(userId: string, raw: unknown) {
    uuidField(userId, 'userId');
    const config = this.ugcPolicyConfiguration();
    if (!config.enabled) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'UGC publishing is disabled until approved policies and moderation response controls are configured.');
    }
    const input = asRecord(raw);
    if (input.policyVersion !== config.policyVersion) {
      throw new DomainError('CONFLICT', 'The policy version changed. Reload the current Terms of Use and Community Standards.');
    }
    if (input.termsAccepted !== true || input.communityStandardsAccepted !== true) {
      throw new DomainError('VALIDATION_FAILED', 'Both Terms of Use and Community Standards must be accepted.');
    }
    const result = await this.txn((tx) =>
      tx.query<{ terms_accepted_at: Date | string; community_standards_accepted_at: Date | string }>(
        `INSERT INTO content_policy_acceptances
           (user_id, policy_version, terms_accepted_at, community_standards_accepted_at)
         VALUES ($1, $2, now(), now())
         ON CONFLICT (user_id, policy_version) DO UPDATE
           SET terms_accepted_at = now(), community_standards_accepted_at = now(), updated_at = now()
         RETURNING terms_accepted_at, community_standards_accepted_at`,
        [userId, config.policyVersion],
      ),
    );
    const row = result.rows[0];
    if (!row) throw new DomainError('INTERNAL', 'Policy acceptance could not be recorded.');
    return {
      accepted: true,
      policyVersion: config.policyVersion,
      termsAcceptedAt: iso(row.terms_accepted_at),
      communityStandardsAcceptedAt: iso(row.community_standards_accepted_at),
    };
  }

  private async assertUgcPolicyAccepted(userId: string): Promise<void> {
    const config = this.ugcPolicyConfiguration();
    if (!config.enabled) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'UGC publishing is disabled until approved policies and moderation response controls are configured.');
    }
    const result = await this.txn((tx) =>
      tx.query<{ terms_accepted_at: Date | string; community_standards_accepted_at: Date | string }>(
        'SELECT terms_accepted_at, community_standards_accepted_at FROM content_policy_acceptances WHERE user_id = $1 AND policy_version = $2',
        [userId, config.policyVersion],
      ),
    );
    const row = result.rows[0];
    if (!row?.terms_accepted_at || !row.community_standards_accepted_at) {
      throw new DomainError('FORBIDDEN', 'Accept the current Terms of Use and Community Standards before creating or publishing user content.', {
        policyVersion: config.policyVersion,
        requiredAction: 'accept_ugc_policy',
      });
    }
  }


  private async setsFor(viewerId: string): Promise<VisibilitySets> {
    const [blocked, following, groups] = await Promise.all([
      this.social.getBlockedUserIds(viewerId),
      this.social.getActiveFollowingIds(viewerId),
      this.txn(async (tx) => {
        const result = await tx.query<{ group_id: string }>(
          "SELECT group_id FROM content_group_members WHERE user_id = $1 AND status = 'active'",
          [viewerId],
        );
        return new Set(result.rows.map((row) => row.group_id));
      }),
    ]);
    return { blocked, following, activeGroups: groups };
  }

  private visible(
    viewerId: string,
    row: { author_id: string; visibility: PostVisibility | StoryVisibility; group_id?: string | null; group_status?: string | null },
    sets: VisibilitySets,
  ): boolean {
    if (row.group_id !== undefined && row.group_id !== null) {
      if (row.group_status !== 'active' || !sets.activeGroups.has(row.group_id)) return false;
    }
    return canViewContent(row.visibility, {
      viewerId,
      authorId: row.author_id,
      blocked: sets.blocked.has(row.author_id),
      viewerFollowsAuthor: sets.following.has(row.author_id),
      activeGroupMember: row.group_id ? sets.activeGroups.has(row.group_id) : false,
    });
  }

  private async requireGroupRole(tx: TxContext, groupId: string, userId: string): Promise<{ role: GroupRole | null; status: 'active' | 'banned' | null }> {
    const result = await tx.query<{ role: GroupRole; status: 'active' | 'banned' }>(
      'SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, userId],
    );
    const row = result.rows[0];
    return { role: row?.role ?? null, status: row?.status ?? null };
  }

  private async assertGroupPosting(groupId: string, userId: string): Promise<void> {
    await this.txn(async (tx) => {
      const group = await tx.query<GroupRow>('SELECT * FROM content_groups WHERE id = $1', [groupId]);
      const current = group.rows[0];
      if (!current || current.status !== 'active') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const member = await this.requireGroupRole(tx, groupId, userId);
      if (member.status !== 'active') throw new DomainError('FORBIDDEN', 'Only active community members may publish there.');
    });
  }

  /**
   * Applies account-deletion retention rules inside one content transaction.
   * Authored posts, comments, stories, drafts and personal engagement are
   * erased. Communities with an active successor are transferred; otherwise
   * the community and its group-scoped records are erased. Moderation reports
   * are retained for audit with free-text details redacted.
   */
  async consumeAccountDeletionEvent(event: OutboxRecord): Promise<{ applied: true }> {
    if (event.topic !== IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC) {
      throw new DomainError('VALIDATION_FAILED', 'Unsupported account deletion event topic.');
    }
    const userId = event.payload.userId;
    if (!isUuid(userId)) {
      throw new DomainError('VALIDATION_FAILED', 'The account deletion event is invalid.');
    }
    await this.txn(async (tx) => {
      const owned = await tx.query<{ id: string }>('SELECT id FROM content_groups WHERE owner_id = $1 ORDER BY id', [userId]);
      for (const group of owned.rows) {
        const successor = await tx.query<{ user_id: string }>(
          `SELECT user_id FROM content_group_members
            WHERE group_id = $1 AND user_id <> $2 AND status = 'active'
            ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'moderator' THEN 1 ELSE 2 END, joined_at ASC
            LIMIT 1`,
          [group.id, userId],
        );
        const nextOwner = successor.rows[0]?.user_id;
        if (nextOwner !== undefined) {
          await tx.query(
            'UPDATE content_groups SET owner_id = $2, updated_at = now() WHERE id = $1 AND owner_id = $3',
            [group.id, nextOwner, userId],
          );
          await tx.query(
            "UPDATE content_group_members SET role = 'owner', updated_at = now() WHERE group_id = $1 AND user_id = $2",
            [group.id, nextOwner],
          );
        } else {
          // Group-scoped posts and drafts reference the group; erase them before
          // removing the community so ON DELETE SET NULL cannot leave orphaned
          // group-visibility rows or violate the post visibility constraint.
          await tx.query('DELETE FROM content_posts WHERE group_id = $1', [group.id]);
          await tx.query('DELETE FROM content_drafts WHERE group_id = $1', [group.id]);
          await tx.query('DELETE FROM content_groups WHERE id = $1 AND owner_id = $2', [group.id, userId]);
        }
      }
      await tx.query('DELETE FROM content_post_reactions WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM content_post_saves WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM content_post_shares WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM content_story_reactions WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM content_story_views WHERE viewer_id = $1', [userId]);
      await tx.query('DELETE FROM content_story_replies WHERE author_id = $1', [userId]);
      await tx.query('DELETE FROM content_post_comments WHERE author_id = $1', [userId]);
      await tx.query('DELETE FROM content_posts WHERE author_id = $1', [userId]);
      await tx.query('DELETE FROM content_stories WHERE author_id = $1', [userId]);
      await tx.query('DELETE FROM content_drafts WHERE owner_id = $1', [userId]);
      await tx.query('DELETE FROM content_group_invitations WHERE inviter_id = $1 OR invitee_id = $1', [userId]);
      await tx.query('DELETE FROM content_group_join_requests WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM content_group_members WHERE user_id = $1', [userId]);
      await tx.query(
        "UPDATE content_reports SET details = '', reporter_id = NULL WHERE reporter_id = $1",
        [userId],
      );
      await tx.query(
        "UPDATE content_moderation_appeals SET statement = '[redacted: account deleted]', appellant_id = NULL WHERE appellant_id = $1",
        [userId],
      );
    });
    return { applied: true };
  }

  // ---------- Posts and feed ----------

  async createPost(authorId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(authorId);
    const input = validatePostInput(raw);
    if (input.groupId !== null) await this.assertGroupPosting(input.groupId, authorId);
    await this.media.assertReadyOwned(authorId, input.mediaIds);
    const postId = randomUUID();
    const mentionRecipients = await this.social.getMentionRecipients(authorId, input.mentions);
    const activeFollowers = input.visibility === 'followers'
      ? await this.social.getActiveFollowerIds(authorId)
      : new Set<string>();
    await this.txn(async (tx) => {
      await tx.query(
        `INSERT INTO content_posts (id, author_id, group_id, body, visibility, status)
         VALUES ($1, $2, $3, $4, $5, 'active')`,
        [postId, authorId, input.groupId, input.body, input.visibility],
      );
      await this.writePostRelations(tx, postId, input.mediaIds, input.hashtags, input.mentions);
      let permittedRecipients = mentionRecipients;
      if (input.visibility === 'private') permittedRecipients = [];
      else if (input.visibility === 'followers') {
        permittedRecipients = mentionRecipients.filter((recipientId) => activeFollowers.has(recipientId));
      } else if (input.visibility === 'group' && input.groupId !== null) {
        const members = await tx.query<{ user_id: string }>(
          "SELECT user_id FROM content_group_members WHERE group_id = $1 AND status = 'active' AND user_id = ANY($2::uuid[])",
          [input.groupId, mentionRecipients],
        );
        const activeMembers = new Set(members.rows.map((row) => row.user_id));
        permittedRecipients = mentionRecipients.filter((recipientId) => activeMembers.has(recipientId));
      }
      for (const recipientId of permittedRecipients) {
        await this.appendNotification(tx, recipientId, 'social.mention', authorId, postId, `mention:${postId}:${recipientId}`);
      }
    });
    return this.getPost(authorId, postId);
  }

  private async writePostRelations(
    tx: TxContext,
    postId: string,
    mediaIds: readonly string[],
    hashtags: readonly string[],
    mentions: readonly string[],
  ): Promise<void> {
    for (let index = 0; index < mediaIds.length; index += 1) {
      await tx.query('INSERT INTO content_post_media (post_id, media_id, position) VALUES ($1, $2, $3)', [postId, mediaIds[index], index]);
    }
    for (const tag of hashtags) {
      await tx.query('INSERT INTO content_post_hashtags (post_id, hashtag) VALUES ($1, $2) ON CONFLICT DO NOTHING', [postId, tag]);
    }
    for (const mention of mentions) {
      await tx.query('INSERT INTO content_post_mentions (post_id, username) VALUES ($1, $2) ON CONFLICT DO NOTHING', [postId, mention]);
    }
  }

  private async findPostRow(tx: TxContext, postId: string): Promise<PostRow | null> {
    const result = await tx.query<PostRow>(
      `SELECT p.*, g.status AS group_status
         FROM content_posts p
         LEFT JOIN content_groups g ON g.id = p.group_id
        WHERE p.id = $1`,
      [postId],
    );
    return result.rows[0] ?? null;
  }

  private async requireVisiblePost(viewerId: string, postId: string): Promise<PostRow> {
    const row = await this.txn((tx) => this.findPostRow(tx, postId));
    if (!row || row.status !== 'active') throw new DomainError('NOT_FOUND', 'This post is unavailable.');
    const sets = await this.setsFor(viewerId);
    if (!this.visible(viewerId, row, sets)) throw new DomainError('NOT_FOUND', 'This post is unavailable.');
    return row;
  }

  private async attachAuthorIdentities<T extends { readonly authorId: string }>(
    viewerId: string,
    items: readonly T[],
  ): Promise<readonly (T & { readonly author: import('../../platform/contracts/social-access').SocialIdentitySummary | null })[]> {
    const authorIds = [...new Set(items.map((item) => item.authorId))];
    const identities = await this.social.getPublicIdentitySummaries(viewerId, authorIds);
    const byId = new Map(identities.map((identity) => [identity.userId, identity]));
    return items.map((item) => ({ ...item, author: byId.get(item.authorId) ?? null }));
  }

  private async attachUserProfiles<T extends { readonly userId: string }>(
    viewerId: string,
    items: readonly T[],
  ): Promise<readonly (T & { readonly profile: import('../../platform/contracts/social-access').SocialIdentitySummary | null })[]> {
    const userIds = [...new Set(items.map((item) => item.userId))];
    const identities = await this.social.getPublicIdentitySummaries(viewerId, userIds);
    const byId = new Map(identities.map((identity) => [identity.userId, identity]));
    return items.map((item) => ({ ...item, profile: byId.get(item.userId) ?? null }));
  }

  async getPost(viewerId: string, postId: string) {
    uuidField(postId, 'postId');
    const row = await this.requireVisiblePost(viewerId, postId);
    const post = await this.txn((tx) => this.hydratePost(tx, row, viewerId));
    return (await this.attachAuthorIdentities(viewerId, [post]))[0]!;
  }

  private async hydratePost(tx: TxContext, row: PostRow, viewerId: string) {
    const media = await tx.query<{ media_id: string }>('SELECT media_id FROM content_post_media WHERE post_id = $1 ORDER BY position ASC', [row.id]);
    const tags = await tx.query<{ hashtag: string }>('SELECT hashtag FROM content_post_hashtags WHERE post_id = $1 ORDER BY hashtag ASC', [row.id]);
    const mentions = await tx.query<{ username: string }>('SELECT username FROM content_post_mentions WHERE post_id = $1 ORDER BY username ASC', [row.id]);
    const counts = await tx.query<{ comments: string; reactions: string; shares: string }>(
      `SELECT
         (SELECT count(*)::text FROM content_post_comments WHERE post_id = $1 AND status = 'active') AS comments,
         (SELECT count(*)::text FROM content_post_reactions WHERE post_id = $1) AS reactions,
         (SELECT count(*)::text FROM content_post_shares WHERE post_id = $1) AS shares`,
      [row.id],
    );
    const viewer = await tx.query<{ reaction: ReactionKind | null; saved: boolean }>(
      `SELECT
         (SELECT kind FROM content_post_reactions WHERE post_id = $1 AND user_id = $2) AS reaction,
         EXISTS (SELECT 1 FROM content_post_saves WHERE post_id = $1 AND user_id = $2) AS saved`,
      [row.id, viewerId],
    );
    const countRow = counts.rows[0];
    const viewerRow = viewer.rows[0];
    return {
      id: row.id,
      authorId: row.author_id,
      groupId: row.group_id,
      body: row.body,
      visibility: row.visibility,
      status: row.status,
      mediaIds: media.rows.map((item) => item.media_id),
      hashtags: tags.rows.map((item) => item.hashtag),
      mentions: mentions.rows.map((item) => item.username),
      commentCount: Number(countRow?.comments ?? 0),
      reactionCount: Number(countRow?.reactions ?? 0),
      shareCount: Number(countRow?.shares ?? 0),
      viewerReaction: viewerRow?.reaction ?? null,
      viewerSaved: Boolean(viewerRow?.saved),
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
    };
  }

  async feed(
    viewerId: string,
    options: {
      readonly limit?: unknown;
      readonly cursor?: unknown;
      readonly hashtag?: unknown;
      readonly authorId?: unknown;
      readonly groupId?: unknown;
      readonly following?: unknown;
    } = {},
  ): Promise<ContentPage<Awaited<ReturnType<ContentService['hydratePost']>>>> {
    const limit = boundedLimit(options.limit);
    const cursor = parseFeedCursor(options.cursor);
    const authorId = optionalUuid(options.authorId, 'authorId');
    const groupId = optionalUuid(options.groupId, 'groupId');
    const followingOnly = options.following === true || options.following === 'true' || options.following === '1';
    let hashtag: string | null = null;
    if (options.hashtag !== undefined && options.hashtag !== null && options.hashtag !== '') {
      if (typeof options.hashtag !== 'string') throw new DomainError('VALIDATION_FAILED', 'hashtag must be text.');
      hashtag = options.hashtag.trim().replace(/^#/, '').toLocaleLowerCase('en-US');
      if (hashtag.length === 0 || hashtag.length > 50) throw new DomainError('VALIDATION_FAILED', 'hashtag is invalid.');
    }
    const sets = await this.setsFor(viewerId);
    const page = await this.txn(async (tx) => {
      const baseParams: unknown[] = [];
      const clauses = ["p.status = 'active'"];
      if (authorId) {
        baseParams.push(authorId);
        clauses.push(`p.author_id = $${baseParams.length}`);
      }
      if (groupId) {
        baseParams.push(groupId);
        clauses.push(`p.group_id = $${baseParams.length}`);
      }
      if (hashtag) {
        baseParams.push(hashtag);
        clauses.push(`EXISTS (SELECT 1 FROM content_post_hashtags h WHERE h.post_id = p.id AND h.hashtag = $${baseParams.length})`);
      }
      const batchSize = Math.max(100, limit * 5);
      let scanCursor = cursor;
      const selected: PostRow[] = [];
      while (selected.length < limit + 1) {
        const params = [...baseParams];
        const pageClauses = [...clauses];
        if (scanCursor) {
          params.push(scanCursor.createdAt, scanCursor.id);
          pageClauses.push(`(p.created_at, p.id) < ($${params.length - 1}::timestamptz, $${params.length}::uuid)`);
        }
        params.push(batchSize);
        const result = await tx.query<PostRow>(
          `SELECT p.*, g.status AS group_status
             FROM content_posts p
             LEFT JOIN content_groups g ON g.id = p.group_id
            WHERE ${pageClauses.join(' AND ')}
            ORDER BY p.created_at DESC, p.id DESC
            LIMIT $${params.length}`,
          params,
        );
        const batch = result.rows;
        if (batch.length === 0) break;
        let filledPage = false;
        for (const row of batch) {
          if (!this.visible(viewerId, row, sets)) continue;
          if (followingOnly && row.author_id !== viewerId && !sets.following.has(row.author_id)) continue;
          selected.push(row);
          if (selected.length >= limit + 1) {
            filledPage = true;
            break;
          }
        }
        if (filledPage) break;
        const last = batch.at(-1);
        if (!last) break;
        scanCursor = { createdAt: iso(last.created_at), id: last.id };
        if (batch.length < batchSize) break;
      }
      const pageRows = selected.slice(0, limit);
      const lastPageRow = pageRows[pageRows.length - 1];
      const nextCursor = selected.length > limit && lastPageRow ? encodeFeedCursor(lastPageRow) : null;
      const items = [];
      for (const row of pageRows) items.push(await this.hydratePost(tx, row, viewerId));
      return { items, nextCursor };
    });
    const items = await this.attachAuthorIdentities(viewerId, page.items);
    return { items, limit, nextCursor: page.nextCursor };
  }

  async updatePost(authorId: string, postId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(authorId);
    uuidField(postId, 'postId');
    const existing = await this.txn((tx) => this.findPostRow(tx, postId));
    if (!existing || existing.status !== 'active' || existing.author_id !== authorId) {
      throw new DomainError('NOT_FOUND', 'This post is unavailable.');
    }
    const input = validatePostInput(raw);
    if (input.groupId !== null && input.groupId !== existing.group_id) await this.assertGroupPosting(input.groupId, authorId);
    await this.media.assertReadyOwned(authorId, input.mediaIds);
    await this.txn(async (tx) => {
      await tx.query(
        `UPDATE content_posts SET body = $2, visibility = $3, group_id = $4, updated_at = now()
          WHERE id = $1 AND author_id = $5 AND status = 'active'`,
        [postId, input.body, input.visibility, input.groupId, authorId],
      );
      await tx.query('DELETE FROM content_post_media WHERE post_id = $1', [postId]);
      await tx.query('DELETE FROM content_post_hashtags WHERE post_id = $1', [postId]);
      await tx.query('DELETE FROM content_post_mentions WHERE post_id = $1', [postId]);
      await this.writePostRelations(tx, postId, input.mediaIds, input.hashtags, input.mentions);
    });
    return this.getPost(authorId, postId);
  }

  async deletePost(actorId: string, postId: string) {
    uuidField(postId, 'postId');
    const row = await this.txn((tx) => this.findPostRow(tx, postId));
    if (!row || row.status !== 'active') throw new DomainError('NOT_FOUND', 'This post is unavailable.');
    await this.txn(async (tx) => {
      const member = row.group_id ? await this.requireGroupRole(tx, row.group_id, actorId) : { role: null, status: null };
      if (!canModerateContent(actorId, row.author_id, member.role, member.status)) {
        throw new DomainError('FORBIDDEN', 'You cannot remove this post.');
      }
      await tx.query("UPDATE content_posts SET status = 'deleted', updated_at = now() WHERE id = $1", [postId]);
    });
    return { postId, status: 'deleted' as const };
  }

  async listComments(viewerId: string, postId: string, rawLimit?: unknown) {
    uuidField(postId, 'postId');
    await this.requireVisiblePost(viewerId, postId);
    const limit = boundedLimit(rawLimit, 30, 100);
    const blocked = await this.social.getBlockedUserIds(viewerId);
    const rows = await this.txn(async (tx) => {
      const result = await tx.query<{ id: string; author_id: string; body: string; created_at: Date | string; updated_at: Date | string }>(
        `SELECT id, author_id, body, created_at, updated_at
           FROM content_post_comments
          WHERE post_id = $1 AND status = 'active'
            AND NOT (author_id = ANY($3::uuid[]))
          ORDER BY created_at DESC, id DESC
          LIMIT $2`,
        [postId, limit, [...blocked]],
      );
      return result.rows.reverse();
    });
    const visible = rows
      .filter((row) => !blocked.has(row.author_id))
      .map((row) => ({
        id: row.id,
        postId,
        authorId: row.author_id,
        body: row.body,
        createdAt: iso(row.created_at),
        updatedAt: iso(row.updated_at),
      }));
    const items = await this.attachAuthorIdentities(viewerId, visible);
    return { items, limit };
  }

  async addComment(authorId: string, postId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(authorId);
    uuidField(postId, 'postId');
    const body = validateCommentInput(raw);
    const post = await this.requireVisiblePost(authorId, postId);
    const commentId = randomUUID();
    await this.txn(async (tx) => {
      await tx.query(
        "INSERT INTO content_post_comments (id, post_id, author_id, body, status) VALUES ($1, $2, $3, $4, 'active')",
        [commentId, postId, authorId, body],
      );
      await tx.query('UPDATE content_posts SET updated_at = now() WHERE id = $1', [postId]);
      await this.appendNotification(tx, post.author_id, 'social.reply', authorId, postId, `comment:${commentId}`);
    });
    return {
      id: commentId,
      postId,
      authorId,
      body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      postAuthorId: post.author_id,
    };
  }

  async deleteComment(actorId: string, commentId: string) {
    uuidField(commentId, 'commentId');
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; post_id: string; author_id: string; status: string; group_id: string | null; post_author_id: string }>(
        `SELECT c.id, c.post_id, c.author_id, c.status, p.group_id, p.author_id AS post_author_id
           FROM content_post_comments c JOIN content_posts p ON p.id = c.post_id
          WHERE c.id = $1 AND p.status = 'active'`,
        [commentId],
      );
      const row = result.rows[0];
      if (!row || row.status !== 'active') throw new DomainError('NOT_FOUND', 'This comment is unavailable.');
      const member = row.group_id ? await this.requireGroupRole(tx, row.group_id, actorId) : { role: null, status: null };
      if (actorId !== row.author_id && actorId !== row.post_author_id && !canModerateContent(actorId, row.author_id, member.role, member.status)) {
        throw new DomainError('FORBIDDEN', 'You cannot remove this comment.');
      }
      await tx.query("UPDATE content_post_comments SET status = 'deleted', updated_at = now() WHERE id = $1", [commentId]);
      return { commentId, status: 'deleted' as const };
    });
  }

  async reactToPost(userId: string, postId: string, raw: unknown) {
    uuidField(postId, 'postId');
    const kind = validateReactionKind(raw);
    const post = await this.requireVisiblePost(userId, postId);
    await this.txn(async (tx) => {
      await tx.query(
        `INSERT INTO content_post_reactions (post_id, user_id, kind)
         VALUES ($1, $2, $3)
         ON CONFLICT (post_id, user_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = now()`,
        [postId, userId, kind],
      );
      await this.appendNotification(tx, post.author_id, 'social.reaction', userId, postId, `reaction:${postId}:${userId}:${kind}`);
    });
    return { postId, reaction: kind };
  }

  async removePostReaction(userId: string, postId: string) {
    uuidField(postId, 'postId');
    await this.requireVisiblePost(userId, postId);
    await this.txn((tx) => tx.query('DELETE FROM content_post_reactions WHERE post_id = $1 AND user_id = $2', [postId, userId]));
    return { postId, reaction: null };
  }

  async savePost(userId: string, postId: string) {
    uuidField(postId, 'postId');
    await this.requireVisiblePost(userId, postId);
    await this.txn((tx) =>
      tx.query('INSERT INTO content_post_saves (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [postId, userId]),
    );
    return { postId, saved: true };
  }

  async unsavePost(userId: string, postId: string) {
    uuidField(postId, 'postId');
    await this.txn((tx) => tx.query('DELETE FROM content_post_saves WHERE post_id = $1 AND user_id = $2', [postId, userId]));
    return { postId, saved: false };
  }

  async listSavedPosts(viewerId: string, rawLimit?: unknown) {
    const limit = boundedLimit(rawLimit);
    const sets = await this.setsFor(viewerId);
    const page = await this.txn(async (tx) => {
      const result = await tx.query<PostRow>(
        `SELECT p.*, g.status AS group_status
           FROM content_post_saves s
           JOIN content_posts p ON p.id = s.post_id
           LEFT JOIN content_groups g ON g.id = p.group_id
          WHERE s.user_id = $1 AND p.status = 'active'
          ORDER BY s.created_at DESC
          LIMIT $2`,
        [viewerId, Math.min(200, limit * 5)],
      );
      const selected = result.rows.filter((row) => this.visible(viewerId, row, sets)).slice(0, limit);
      const items = [];
      for (const row of selected) items.push(await this.hydratePost(tx, row, viewerId));
      return items;
    });
    const items = await this.attachAuthorIdentities(viewerId, page);
    return { items, limit };
  }

  async sharePost(userId: string, postId: string) {
    uuidField(postId, 'postId');
    await this.requireVisiblePost(userId, postId);
    const shareId = randomUUID();
    const count = await this.txn(async (tx) => {
      await tx.query('INSERT INTO content_post_shares (id, post_id, user_id) VALUES ($1, $2, $3)', [shareId, postId, userId]);
      const result = await tx.query<{ total: string }>('SELECT count(*)::text AS total FROM content_post_shares WHERE post_id = $1', [postId]);
      return Number(result.rows[0]?.total ?? 0);
    });
    return { shareId, postId, shareCount: count };
  }

  async trendingHashtags(rawLimit?: unknown) {
    const limit = boundedLimit(rawLimit, 10, 50);
    return this.txn(async (tx) => {
      const result = await tx.query<{ hashtag: string; posts: string }>(
        `SELECT h.hashtag, count(*)::text AS posts
           FROM content_post_hashtags h
           JOIN content_posts p ON p.id = h.post_id AND p.status = 'active' AND p.visibility = 'public'
          GROUP BY h.hashtag
          ORDER BY count(*) DESC, h.hashtag ASC
          LIMIT $1`,
        [limit],
      );
      return { items: result.rows.map((row) => ({ hashtag: row.hashtag, postCount: Number(row.posts) })), limit };
    });
  }

  // ---------- Stories ----------

  async createStory(authorId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(authorId);
    const input = validateStoryInput(raw);
    await this.media.assertReadyOwned(authorId, input.mediaIds);
    const storyId = randomUUID();
    const expiresAt = storyExpiresAt();
    await this.txn(async (tx) => {
      await tx.query(
        'INSERT INTO content_stories (id, author_id, body, visibility, expires_at) VALUES ($1, $2, $3, $4, $5)',
        [storyId, authorId, input.body, input.visibility, expiresAt],
      );
      for (let index = 0; index < input.mediaIds.length; index += 1) {
        await tx.query('INSERT INTO content_story_media (story_id, media_id, position) VALUES ($1, $2, $3)', [storyId, input.mediaIds[index], index]);
      }
    });
    return this.getStory(authorId, storyId);
  }

  private async findStoryRow(tx: TxContext, storyId: string): Promise<StoryRow | null> {
    const result = await tx.query<StoryRow>('SELECT * FROM content_stories WHERE id = $1', [storyId]);
    return result.rows[0] ?? null;
  }

  private async requireVisibleStory(viewerId: string, storyId: string): Promise<StoryRow> {
    const row = await this.txn((tx) => this.findStoryRow(tx, storyId));
    if (!row || !isStoryActive(row.expires_at, row.deleted_at)) throw new DomainError('NOT_FOUND', 'This story is unavailable.');
    const sets = await this.setsFor(viewerId);
    if (!this.visible(viewerId, row, sets)) throw new DomainError('NOT_FOUND', 'This story is unavailable.');
    return row;
  }

  async getStory(viewerId: string, storyId: string) {
    uuidField(storyId, 'storyId');
    const row = await this.requireVisibleStory(viewerId, storyId);
    const story = await this.txn((tx) => this.hydrateStory(tx, row, viewerId));
    return (await this.attachAuthorIdentities(viewerId, [story]))[0]!;
  }

  private async hydrateStory(tx: TxContext, row: StoryRow, viewerId: string) {
    const media = await tx.query<{ media_id: string }>('SELECT media_id FROM content_story_media WHERE story_id = $1 ORDER BY position ASC', [row.id]);
    const counts = await tx.query<{ views: string; replies: string; reactions: string }>(
      `SELECT
         (SELECT count(*)::text FROM content_story_views WHERE story_id = $1) AS views,
         (SELECT count(*)::text FROM content_story_replies WHERE story_id = $1) AS replies,
         (SELECT count(*)::text FROM content_story_reactions WHERE story_id = $1) AS reactions`,
      [row.id],
    );
    const viewer = await tx.query<{ reaction: ReactionKind | null; viewed: boolean }>(
      `SELECT
         (SELECT kind FROM content_story_reactions WHERE story_id = $1 AND user_id = $2) AS reaction,
         EXISTS (SELECT 1 FROM content_story_views WHERE story_id = $1 AND viewer_id = $2) AS viewed`,
      [row.id, viewerId],
    );
    const countRow = counts.rows[0];
    const viewerRow = viewer.rows[0];
    return {
      id: row.id,
      authorId: row.author_id,
      body: row.body,
      visibility: row.visibility,
      mediaIds: media.rows.map((item) => item.media_id),
      expiresAt: iso(row.expires_at),
      active: isStoryActive(row.expires_at, row.deleted_at),
      viewCount: Number(countRow?.views ?? 0),
      replyCount: Number(countRow?.replies ?? 0),
      reactionCount: Number(countRow?.reactions ?? 0),
      viewerReaction: viewerRow?.reaction ?? null,
      viewerViewed: Boolean(viewerRow?.viewed),
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
    };
  }

  async listActiveStories(
    viewerId: string,
    options: { readonly limit?: unknown; readonly authorId?: unknown } = {},
  ): Promise<ContentPage<Awaited<ReturnType<ContentService['hydrateStory']>>>> {
    const limit = boundedLimit(options.limit, 30, 100);
    const authorId = optionalUuid(options.authorId, 'authorId');
    const sets = await this.setsFor(viewerId);
    const page = await this.txn(async (tx) => {
      const selected: StoryRow[] = [];
      let scanCursor: { readonly createdAt: string; readonly id: string } | null = null;
      const batchSize = Math.max(100, limit * 5);
      while (selected.length < limit) {
        const params: unknown[] = [];
        const clauses = ['deleted_at IS NULL', 'expires_at > now()'];
        if (authorId) {
          params.push(authorId);
          clauses.push(`author_id = ${params.length}`);
        }
        if (scanCursor) {
          params.push(scanCursor.createdAt, scanCursor.id);
          clauses.push(`(created_at, id) < (${params.length - 1}::timestamptz, ${params.length}::uuid)`);
        }
        params.push(batchSize);
        const result = await tx.query<StoryRow>(
          `SELECT * FROM content_stories
            WHERE ${clauses.join(' AND ')}
            ORDER BY created_at DESC, id DESC
            LIMIT ${params.length}`,
          params,
        );
        if (result.rows.length === 0) break;
        for (const row of result.rows) {
          if (this.visible(viewerId, row, sets)) selected.push(row);
          if (selected.length >= limit) break;
        }
        const last = result.rows.at(-1);
        if (!last || result.rows.length < batchSize) break;
        scanCursor = { createdAt: iso(last.created_at), id: last.id };
      }
      const items = [];
      for (const row of selected) items.push(await this.hydrateStory(tx, row, viewerId));
      return items;
    });
    const items = await this.attachAuthorIdentities(viewerId, page);
    return { items, limit };
  }

  async viewStory(viewerId: string, storyId: string) {
    uuidField(storyId, 'storyId');
    const row = await this.requireVisibleStory(viewerId, storyId);
    const story = await this.txn(async (tx) => {
      await tx.query(
        `INSERT INTO content_story_views (story_id, viewer_id, viewed_at)
         VALUES ($1, $2, now())
         ON CONFLICT (story_id, viewer_id) DO UPDATE SET viewed_at = now()`,
        [storyId, viewerId],
      );
      return this.hydrateStory(tx, row, viewerId);
    });
    return (await this.attachAuthorIdentities(viewerId, [story]))[0]!;
  }

  async replyToStory(authorId: string, storyId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(authorId);
    uuidField(storyId, 'storyId');
    const body = validateStoryReplyInput(raw);
    const story = await this.requireVisibleStory(authorId, storyId);
    const replyId = randomUUID();
    await this.txn(async (tx) => {
      await tx.query('INSERT INTO content_story_replies (id, story_id, author_id, body) VALUES ($1, $2, $3, $4)', [replyId, storyId, authorId, body]);
      await this.appendNotification(tx, story.author_id, 'social.story.reply', authorId, storyId, `story-reply:${replyId}`);
    });
    return { id: replyId, storyId, authorId, body, createdAt: new Date().toISOString() };
  }

  async reactToStory(userId: string, storyId: string, raw: unknown) {
    uuidField(storyId, 'storyId');
    const kind = validateReactionKind(raw);
    const story = await this.requireVisibleStory(userId, storyId);
    await this.txn(async (tx) => {
      await tx.query(
        `INSERT INTO content_story_reactions (story_id, user_id, kind)
         VALUES ($1, $2, $3)
         ON CONFLICT (story_id, user_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = now()`,
        [storyId, userId, kind],
      );
      await this.appendNotification(tx, story.author_id, 'social.story.reaction', userId, storyId, `story-reaction:${storyId}:${userId}:${kind}`);
    });
    return { storyId, reaction: kind };
  }

  async deleteStory(authorId: string, storyId: string) {
    uuidField(storyId, 'storyId');
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; author_id: string; deleted_at: Date | string | null }>(
        'SELECT id, author_id, deleted_at FROM content_stories WHERE id = $1',
        [storyId],
      );
      const row = result.rows[0];
      if (!row || row.deleted_at !== null) throw new DomainError('NOT_FOUND', 'This story is unavailable.');
      if (row.author_id !== authorId) throw new DomainError('FORBIDDEN', 'You cannot delete this story.');
      await tx.query('UPDATE content_stories SET deleted_at = now(), updated_at = now() WHERE id = $1', [storyId]);
      return { storyId, status: 'deleted' as const };
    });
  }

  // ---------- Communities ----------

  private async groupView(tx: TxContext, row: GroupRow, viewerId: string) {
    const membership = await tx.query<{ role: GroupRole; status: string }>(
      'SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2',
      [row.id, viewerId],
    );
    const count = await tx.query<{ total: string }>(
      "SELECT count(*)::text AS total FROM content_group_members WHERE group_id = $1 AND status = 'active'",
      [row.id],
    );
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      description: row.description,
      visibility: row.visibility,
      joinPolicy: row.join_policy,
      status: row.status,
      memberCount: Number(count.rows[0]?.total ?? 0),
      viewerRole: membership.rows[0]?.role ?? null,
      viewerStatus: membership.rows[0]?.status ?? null,
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
    };
  }

  async createGroup(ownerId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(ownerId);
    const input = validateGroupInput(raw);
    const groupId = randomUUID();
    await this.txn(async (tx) => {
      await tx.query(
        `INSERT INTO content_groups (id, owner_id, name, description, visibility, join_policy, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
        [groupId, ownerId, input.name, input.description, input.visibility, input.joinPolicy],
      );
      await tx.query(
        "INSERT INTO content_group_members (group_id, user_id, role, status) VALUES ($1, $2, 'owner', 'active')",
        [groupId, ownerId],
      );
    });
    return this.getGroup(ownerId, groupId);
  }

  async getGroup(viewerId: string, groupId: string) {
    uuidField(groupId, 'groupId');
    return this.txn(async (tx) => {
      const result = await tx.query<GroupRow>('SELECT * FROM content_groups WHERE id = $1', [groupId]);
      const row = result.rows[0];
      if (!row || row.status === 'removed') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const membership = await this.requireGroupRole(tx, groupId, viewerId);
      if (row.visibility === 'private' && membership.status !== 'active') {
        throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      }
      if (row.status !== 'active' && !canManageGroup(membership.role, membership.status)) {
        throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      }
      return this.groupView(tx, row, viewerId);
    });
  }

  async discoverGroups(viewerId: string, raw: { readonly search?: unknown; readonly limit?: unknown } = {}) {
    const search = normalizeGroupSearch(raw.search);
    const limit = boundedLimit(raw.limit);
    return this.txn(async (tx) => {
      const params: unknown[] = [];
      const clauses = ["status = 'active'", "visibility = 'public'"];
      if (search !== null) {
        params.push(`%${search.replace(/[%_]/g, '\\$&')}%`);
        clauses.push(`(lower(name) LIKE $${params.length} ESCAPE '\\' OR lower(description) LIKE $${params.length} ESCAPE '\\')`);
      }
      params.push(limit);
      const result = await tx.query<GroupRow>(
        `SELECT * FROM content_groups WHERE ${clauses.join(' AND ')} ORDER BY updated_at DESC, id DESC LIMIT $${params.length}`,
        params,
      );
      const items = [];
      for (const row of result.rows) items.push(await this.groupView(tx, row, viewerId));
      return { items, limit };
    });
  }

  async listMyGroups(viewerId: string, rawLimit?: unknown) {
    const limit = boundedLimit(rawLimit);
    return this.txn(async (tx) => {
      const result = await tx.query<GroupRow>(
        `SELECT g.* FROM content_groups g
           JOIN content_group_members m ON m.group_id = g.id
          WHERE m.user_id = $1 AND m.status = 'active' AND g.status <> 'removed'
          ORDER BY g.updated_at DESC LIMIT $2`,
        [viewerId, limit],
      );
      const items = [];
      for (const row of result.rows) items.push(await this.groupView(tx, row, viewerId));
      return { items, limit };
    });
  }

  async listGroupMessageInbox(userId: string, rawLimit?: unknown) {
    uuidField(userId, 'userId');
    const limit = boundedLimit(rawLimit, 30, 100);
    return this.txn(async (tx) => {
      const result = await tx.query<{
        group_id: string; name: string; visibility: GroupVisibility; join_policy: GroupJoinPolicy;
        role: GroupRole; member_count: number; unread_count: number;
        last_message_id: string | null; last_message_body: string | null;
        last_message_sender_user_id: string | null; last_message_created_at: Date | string | null;
        updated_at: Date | string;
      }>(
        'SELECT g.id AS group_id, g.name, g.visibility, g.join_policy, m.role, ' +
        "(SELECT count(*)::int FROM content_group_members active_members WHERE active_members.group_id = g.id AND active_members.status = 'active') AS member_count, " +
        "(SELECT count(*)::int FROM content_group_messages unread WHERE unread.group_id = g.id AND unread.sender_user_id <> $1 AND unread.created_at > COALESCE(m.messages_last_read_at, m.joined_at)) AS unread_count, " +
        'latest.id AS last_message_id, latest.body AS last_message_body, latest.sender_user_id AS last_message_sender_user_id, ' +
        'latest.created_at AS last_message_created_at, GREATEST(g.updated_at, COALESCE(latest.created_at, g.updated_at)) AS updated_at ' +
        'FROM content_group_members m JOIN content_groups g ON g.id = m.group_id ' +
        'LEFT JOIN LATERAL (SELECT id, body, sender_user_id, created_at FROM content_group_messages WHERE group_id = g.id ORDER BY created_at DESC, id DESC LIMIT 1) latest ON true ' +
        "WHERE m.user_id = $1 AND m.status = 'active' AND g.status = 'active' " +
        'ORDER BY GREATEST(g.updated_at, COALESCE(latest.created_at, g.updated_at)) DESC, g.id DESC LIMIT $2',
        [userId, limit],
      );
      return {
        items: result.rows.map((row) => ({
          groupId: row.group_id,
          name: row.name,
          visibility: row.visibility,
          joinPolicy: row.join_policy,
          role: row.role,
          memberCount: Number(row.member_count),
          unreadCount: Number(row.unread_count),
          lastMessage: row.last_message_id === null ? null : {
            id: row.last_message_id,
            body: row.last_message_body ?? '',
            senderUserId: row.last_message_sender_user_id ?? '',
            createdAt: iso(row.last_message_created_at ?? row.updated_at),
          },
          updatedAt: iso(row.updated_at),
        })),
        limit,
      };
    });
  }

  async listGroupMessages(userId: string, groupId: string, raw: { readonly limit?: unknown; readonly cursor?: unknown } = {}) {
    uuidField(userId, 'userId');
    uuidField(groupId, 'groupId');
    const limit = boundedLimit(raw.limit, 50, 100);
    const cursor = parseFeedCursor(raw.cursor);
    const membership = await this.txn(async (tx) => {
      const group = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      if (!group.rows[0]) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      return this.requireGroupRole(tx, groupId, userId);
    });
    if (membership.status === 'banned') throw new DomainError('FORBIDDEN', 'You cannot read messages in this community.');
    if (membership.status !== 'active') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
    const page = await this.txn(async (tx) => {
      const result = await tx.query<{
        id: string; group_id: string; sender_user_id: string; body: string;
        created_at: Date | string; username: string | null; display_name: string | null;
      }>(
        'SELECT message.id, message.group_id, message.sender_user_id, message.body, message.created_at, profile.username, profile.display_name ' +
        'FROM content_group_messages message LEFT JOIN profiles profile ON profile.user_id = message.sender_user_id ' +
        'WHERE message.group_id = $1 AND ($2::timestamptz IS NULL OR (message.created_at, message.id) < ($2::timestamptz, $3::uuid)) ' +
        'ORDER BY message.created_at DESC, message.id DESC LIMIT $4',
        [groupId, cursor?.createdAt ?? null, cursor?.id ?? null, limit + 1],
      );
      return result.rows;
    });
    const hasMore = page.length > limit;
    const chronological = page.slice(0, limit).reverse();
    return {
      items: chronological.map((row) => ({
        id: row.id,
        groupId: row.group_id,
        senderUserId: row.sender_user_id,
        body: row.body,
        createdAt: iso(row.created_at),
        sender: row.username === null ? null : {
          username: row.username,
          displayName: row.display_name ?? row.username,
        },
      })),
      limit,
      nextCursor: hasMore && chronological.length > 0
        ? encodeFeedCursor(chronological[0] as { created_at: Date | string; id: string })
        : null,
    };
  }

  async sendGroupMessage(userId: string, groupId: string, raw: unknown) {
    uuidField(userId, 'userId');
    uuidField(groupId, 'groupId');
    const input = asRecord(raw);
    const body = boundedModerationText(input.body, 'Message', 4000);
    const clientMessageId = uuidField(input.clientMessageId, 'clientMessageId');
    return this.txn(async (tx) => {
      const group = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      if (!group.rows[0]) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const membership = await this.requireGroupRole(tx, groupId, userId);
      if (membership.status === 'banned') throw new DomainError('FORBIDDEN', 'You cannot send messages in this community.');
      if (membership.status !== 'active') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const inserted = await tx.query<{
        id: string; group_id: string; sender_user_id: string; body: string; created_at: Date | string;
      }>(
        'INSERT INTO content_group_messages (id, group_id, sender_user_id, client_message_id, body) ' +
        'VALUES ($1, $2, $3, $4, $5) ON CONFLICT (sender_user_id, client_message_id) DO NOTHING ' +
        'RETURNING id, group_id, sender_user_id, body, created_at',
        [randomUUID(), groupId, userId, clientMessageId, body],
      );
      let message = inserted.rows[0];
      if (!message) {
        const duplicate = await tx.query<{
          id: string; group_id: string; sender_user_id: string; body: string; created_at: Date | string;
        }>(
          'SELECT id, group_id, sender_user_id, body, created_at FROM content_group_messages WHERE sender_user_id = $1 AND client_message_id = $2',
          [userId, clientMessageId],
        );
        message = duplicate.rows[0];
        if (!message || message.group_id !== groupId || message.body !== body) {
          throw new DomainError('CONFLICT', 'This message reference was already used for a different message.');
        }
      }
      await tx.query('UPDATE content_groups SET updated_at = now() WHERE id = $1', [groupId]);
      return {
        id: message.id, groupId: message.group_id, senderUserId: message.sender_user_id,
        body: message.body, createdAt: iso(message.created_at),
      };
    });
  }

  async markGroupMessagesRead(userId: string, groupId: string) {
    uuidField(userId, 'userId');
    uuidField(groupId, 'groupId');
    return this.txn(async (tx) => {
      const group = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      if (!group.rows[0]) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const membership = await this.requireGroupRole(tx, groupId, userId);
      if (membership.status === 'banned') throw new DomainError('FORBIDDEN', 'You cannot read messages in this community.');
      if (membership.status !== 'active') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      await tx.query(
        "UPDATE content_group_members SET messages_last_read_at = now(), updated_at = now() WHERE group_id = $1 AND user_id = $2 AND status = 'active'",
        [groupId, userId],
      );
      return { groupId, read: true };
    });
  }

  async updateGroup(actorId: string, groupId: string, raw: unknown) {
    await this.assertUgcPolicyAccepted(actorId);
    uuidField(groupId, 'groupId');
    const input = validateGroupInput(raw);
    return this.txn(async (tx) => {
      const result = await tx.query<GroupRow>('SELECT * FROM content_groups WHERE id = $1', [groupId]);
      const row = result.rows[0];
      if (!row || row.status === 'removed') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const member = await this.requireGroupRole(tx, groupId, actorId);
      if (!canOwnGroup(member.role, member.status)) throw new DomainError('FORBIDDEN', 'Only the community owner may edit it.');
      const updated = await tx.query<GroupRow>(
        `UPDATE content_groups
            SET name = $2, description = $3, visibility = $4, join_policy = $5, updated_at = now()
          WHERE id = $1 RETURNING *`,
        [groupId, input.name, input.description, input.visibility, input.joinPolicy],
      );
      return this.groupView(tx, updated.rows[0] as GroupRow, actorId);
    });
  }

  async deleteGroup(actorId: string, groupId: string) {
    uuidField(groupId, 'groupId');
    return this.txn(async (tx) => {
      const result = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      const row = result.rows[0];
      if (!row) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const member = await this.requireGroupRole(tx, groupId, actorId);
      if (!canOwnGroup(member.role, member.status)) throw new DomainError('FORBIDDEN', 'Only the community owner may delete it.');
      await tx.query("UPDATE content_groups SET status = 'removed', updated_at = now() WHERE id = $1", [groupId]);
      return { groupId, status: 'removed' as const };
    });
  }

  async joinGroup(userId: string, groupId: string) {
    uuidField(groupId, 'groupId');
    const blockedAccounts = await this.social.getBlockedUserIds(userId);
    return this.txn(async (tx) => {
      const groupResult = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      const group = groupResult.rows[0];
      if (!group || blockedAccounts.has(group.owner_id)) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      if (group.visibility === 'private') {
        const member = await this.requireGroupRole(tx, groupId, userId);
        if (member.status !== 'active' && group.join_policy === 'invite') {
          throw new DomainError('FORBIDDEN', 'This community is invitation only.');
        }
      }
      const current = await this.requireGroupRole(tx, groupId, userId);
      if (current.status === 'banned') throw new DomainError('FORBIDDEN', 'You cannot join this community.');
      if (current.status === 'active') {
        return { groupId, status: 'active' as const };
      }
      const disposition = joinDisposition(group.join_policy);
      if (disposition === 'invite_required') throw new DomainError('FORBIDDEN', 'This community is invitation only.');
      if (disposition === 'active') {
        await tx.query(
          `INSERT INTO content_group_members (group_id, user_id, role, status)
           VALUES ($1, $2, 'member', 'active')
           ON CONFLICT (group_id, user_id) DO UPDATE SET status = 'active', role = 'member', updated_at = now()`,
          [groupId, userId],
        );
        return { groupId, status: 'active' as const };
      }
      const pending = await tx.query<{ id: string }>(
        "SELECT id FROM content_group_join_requests WHERE group_id = $1 AND user_id = $2 AND status = 'pending'",
        [groupId, userId],
      );
      if (pending.rows[0]) return { groupId, status: 'pending' as const, requestId: pending.rows[0].id };
      const requestId = randomUUID();
      await tx.query(
        "INSERT INTO content_group_join_requests (id, group_id, user_id, status) VALUES ($1, $2, $3, 'pending')",
        [requestId, groupId, userId],
      );
      const managers = await tx.query<{ user_id: string }>(
        "SELECT user_id FROM content_group_members WHERE group_id = $1 AND role IN ('owner', 'moderator') AND status = 'active'",
        [groupId],
      );
      for (const manager of managers.rows) {
        if (blockedAccounts.has(manager.user_id)) continue;
        await this.appendNotification(tx, manager.user_id, 'social.group.join_request', userId, groupId, `group-join-request:${requestId}:${manager.user_id}`);
      }
      return { groupId, status: 'pending' as const, requestId };
    });
  }

  async leaveGroup(userId: string, groupId: string) {
    uuidField(groupId, 'groupId');
    return this.txn(async (tx) => {
      const member = await this.requireGroupRole(tx, groupId, userId);
      if (member.status !== 'active') throw new DomainError('NOT_FOUND', 'You are not an active member of this community.');
      if (member.role === 'owner') throw new DomainError('CONFLICT', 'The owner cannot leave; delete the community instead.');
      await tx.query('DELETE FROM content_group_members WHERE group_id = $1 AND user_id = $2', [groupId, userId]);
      return { groupId, status: 'left' as const };
    });
  }

  async listGroupMembers(viewerId: string, groupId: string, rawLimit?: unknown) {
    uuidField(groupId, 'groupId');
    const limit = boundedLimit(rawLimit, 50, 100);
    const page = await this.txn(async (tx) => {
      const groupResult = await tx.query<GroupRow>('SELECT * FROM content_groups WHERE id = $1', [groupId]);
      const group = groupResult.rows[0];
      if (!group || group.status === 'removed') throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      const viewerMembership = await this.requireGroupRole(tx, groupId, viewerId);
      if (group.visibility === 'private' && viewerMembership.status !== 'active') {
        throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      }
      const canManage = canManageGroup(viewerMembership.role, viewerMembership.status);
      const result = await tx.query<{ user_id: string; role: GroupRole; status: 'active' | 'banned'; joined_at: Date | string }>(
        `SELECT user_id, role, status, joined_at FROM content_group_members
          WHERE group_id = $1 AND (status = 'active' OR $3::boolean)
          ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'moderator' THEN 1 ELSE 2 END, joined_at ASC
          LIMIT $2`,
        [groupId, limit, canManage],
      );
      return {
        items: result.rows.map((row) => ({ userId: row.user_id, role: row.role, status: row.status, joinedAt: iso(row.joined_at) })),
        limit,
      };
    });
    const items = await this.attachUserProfiles(viewerId, page.items);
    return { items, limit };
  }

  async listJoinRequests(managerId: string, groupId: string) {
    uuidField(groupId, 'groupId');
    const items = await this.txn(async (tx) => {
      const member = await this.requireGroupRole(tx, groupId, managerId);
      if (!canManageGroup(member.role, member.status)) throw new DomainError('FORBIDDEN', 'Moderator access is required.');
      const result = await tx.query<{ id: string; user_id: string; status: string; created_at: Date | string }>(
        "SELECT id, user_id, status, created_at FROM content_group_join_requests WHERE group_id = $1 AND status = 'pending' ORDER BY created_at ASC",
        [groupId],
      );
      return result.rows.map((row) => ({ id: row.id, userId: row.user_id, status: row.status, createdAt: iso(row.created_at) }));
    });
    return { items: await this.attachUserProfiles(managerId, items) };
  }

  async reviewJoinRequest(managerId: string, groupId: string, requestId: string, raw: unknown) {
    uuidField(groupId, 'groupId');
    uuidField(requestId, 'requestId');
    const input = asRecord(raw);
    const approve = input.decision;
    if (approve !== 'approve' && approve !== 'reject') throw new DomainError('VALIDATION_FAILED', 'decision must be approve or reject.');
    const blockedAccounts = await this.social.getBlockedUserIds(managerId);
    return this.txn(async (tx) => {
      const member = await this.requireGroupRole(tx, groupId, managerId);
      if (!canManageGroup(member.role, member.status)) throw new DomainError('FORBIDDEN', 'Moderator access is required.');
      const result = await tx.query<{ id: string; user_id: string; status: string }>(
        'SELECT id, user_id, status FROM content_group_join_requests WHERE id = $1 AND group_id = $2 FOR UPDATE',
        [requestId, groupId],
      );
      const request = result.rows[0];
      if (!request || request.status !== 'pending') throw new DomainError('NOT_FOUND', 'This join request is unavailable.');
      if (approve === 'approve') {
        const banned = await this.requireGroupRole(tx, groupId, request.user_id);
        if (banned.status === 'banned') throw new DomainError('CONFLICT', 'A banned account cannot be approved.');
        await tx.query(
          `INSERT INTO content_group_members (group_id, user_id, role, status)
           VALUES ($1, $2, 'member', 'active')
           ON CONFLICT (group_id, user_id) DO UPDATE SET status = 'active', updated_at = now()`,
          [groupId, request.user_id],
        );
        await tx.query("UPDATE content_group_join_requests SET status = 'approved', responded_at = now() WHERE id = $1", [requestId]);
        if (!blockedAccounts.has(request.user_id)) {
          await this.appendNotification(tx, request.user_id, 'social.group.join_request_result', managerId, groupId, `join-request-result:${requestId}:approved`);
        }
        return { requestId, status: 'approved' as const, userId: request.user_id };
      }
      await tx.query("UPDATE content_group_join_requests SET status = 'rejected', responded_at = now() WHERE id = $1", [requestId]);
      if (!blockedAccounts.has(request.user_id)) {
        await this.appendNotification(tx, request.user_id, 'social.group.join_request_result', managerId, groupId, `join-request-result:${requestId}:rejected`);
      }
      return { requestId, status: 'rejected' as const, userId: request.user_id };
    });
  }

  async inviteToGroup(inviterId: string, groupId: string, raw: unknown) {
    uuidField(groupId, 'groupId');
    const inviteeId = uuidField(asRecord(raw).userId, 'userId');
    if (inviteeId === inviterId) throw new DomainError('VALIDATION_FAILED', 'You cannot invite yourself.');
    const blockedAccounts = await this.social.getBlockedUserIds(inviterId);
    return this.txn(async (tx) => {
      const member = await this.requireGroupRole(tx, groupId, inviterId);
      if (!canManageGroup(member.role, member.status)) throw new DomainError('FORBIDDEN', 'Moderator access is required.');
      const ownerResult = await tx.query<{ owner_id: string }>("SELECT owner_id FROM content_groups WHERE id = $1 AND status = 'active'", [groupId]);
      const groupOwner = ownerResult.rows[0]?.owner_id ?? null;
      if (groupOwner === null) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
      if (blockedAccounts.has(inviteeId) || blockedAccounts.has(groupOwner)) {
        throw new DomainError('FORBIDDEN', 'You cannot invite an account involved in a block relationship with the community owner or inviter.');
      }
      const invitee = await this.requireGroupRole(tx, groupId, inviteeId);
      if (invitee.status === 'active') throw new DomainError('CONFLICT', 'This account is already a member.');
      if (invitee.status === 'banned') throw new DomainError('CONFLICT', 'A banned account cannot be invited.');
      const existing = await tx.query<{ id: string }>(
        "SELECT id FROM content_group_invitations WHERE group_id = $1 AND invitee_id = $2 AND status = 'pending'",
        [groupId, inviteeId],
      );
      if (existing.rows[0]) return { invitationId: existing.rows[0].id, groupId, inviteeId, status: 'pending' as const };
      const invitationId = randomUUID();
      await tx.query(
        "INSERT INTO content_group_invitations (id, group_id, inviter_id, invitee_id, status) VALUES ($1, $2, $3, $4, 'pending')",
        [invitationId, groupId, inviterId, inviteeId],
      );
      await this.appendNotification(tx, inviteeId, 'social.group.invitation', inviterId, groupId, `group-invite:${invitationId}`);
      return { invitationId, groupId, inviteeId, status: 'pending' as const };
    });
  }

  async listMyInvitations(viewerId: string) {
    const items = await this.txn(async (tx) => {
      const result = await tx.query<{ id: string; group_id: string; inviter_id: string; status: string; created_at: Date | string; group_name: string }>(
        `SELECT i.id, i.group_id, i.inviter_id, i.status, i.created_at, g.name AS group_name
           FROM content_group_invitations i JOIN content_groups g ON g.id = i.group_id
          WHERE i.invitee_id = $1 AND i.status = 'pending' AND g.status = 'active'
          ORDER BY i.created_at DESC`,
        [viewerId],
      );
      return result.rows.map((row) => ({
        id: row.id,
        groupId: row.group_id,
        groupName: row.group_name,
        inviterId: row.inviter_id,
        status: row.status,
        createdAt: iso(row.created_at),
      }));
    });
    const identities = await this.social.getPublicIdentitySummaries(viewerId, items.map((item) => item.inviterId));
    const byId = new Map(identities.map((identity) => [identity.userId, identity]));
    return { items: items.map((item) => ({ ...item, inviter: byId.get(item.inviterId) ?? null })) };
  }

  async respondToInvitation(viewerId: string, invitationId: string, raw: unknown) {
    uuidField(invitationId, 'invitationId');
    const decision = asRecord(raw).decision;
    if (decision !== 'accept' && decision !== 'decline') {
      throw new DomainError('VALIDATION_FAILED', 'decision must be accept or decline.');
    }
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; group_id: string; invitee_id: string; status: string }>(
        'SELECT id, group_id, invitee_id, status FROM content_group_invitations WHERE id = $1 FOR UPDATE',
        [invitationId],
      );
      const invitation = result.rows[0];
      if (!invitation || invitation.invitee_id !== viewerId || invitation.status !== 'pending') {
        throw new DomainError('NOT_FOUND', 'This invitation is unavailable.');
      }
      if (decision === 'accept') {
        const current = await this.requireGroupRole(tx, invitation.group_id, viewerId);
        if (current.status === 'banned') throw new DomainError('FORBIDDEN', 'You cannot join this community.');
        await tx.query(
          `INSERT INTO content_group_members (group_id, user_id, role, status)
           VALUES ($1, $2, 'member', 'active')
           ON CONFLICT (group_id, user_id) DO UPDATE SET status = 'active', updated_at = now()`,
          [invitation.group_id, viewerId],
        );
        await tx.query("UPDATE content_group_invitations SET status = 'accepted', responded_at = now() WHERE id = $1", [invitationId]);
        return { invitationId, groupId: invitation.group_id, status: 'accepted' as const };
      }
      await tx.query("UPDATE content_group_invitations SET status = 'declined', responded_at = now() WHERE id = $1", [invitationId]);
      return { invitationId, groupId: invitation.group_id, status: 'declined' as const };
    });
  }

  async setGroupMemberStatus(actorId: string, groupId: string, targetId: string, raw: unknown) {
    uuidField(groupId, 'groupId');
    uuidField(targetId, 'targetId');
    const status = asRecord(raw).status;
    if (status !== 'active' && status !== 'banned') throw new DomainError('VALIDATION_FAILED', 'status must be active or banned.');
    return this.txn(async (tx) => {
      const actor = await this.requireGroupRole(tx, groupId, actorId);
      if (!canManageGroup(actor.role, actor.status)) throw new DomainError('FORBIDDEN', 'Moderator access is required.');
      if (actorId === targetId) throw new DomainError('CONFLICT', 'You cannot moderate your own membership.');
      const target = await this.requireGroupRole(tx, groupId, targetId);
      if (!target.role) throw new DomainError('NOT_FOUND', 'This member is unavailable.');
      if (target.role === 'owner') throw new DomainError('FORBIDDEN', 'The community owner cannot be moderated.');
      if (actor.role !== 'owner' && target.role === 'moderator') {
        throw new DomainError('FORBIDDEN', 'Only the owner may moderate a moderator.');
      }
      await tx.query('UPDATE content_group_members SET status = $3, updated_at = now() WHERE group_id = $1 AND user_id = $2', [groupId, targetId, status]);
      if (status === 'banned') {
        await tx.query("UPDATE content_group_invitations SET status = 'revoked', responded_at = now() WHERE group_id = $1 AND invitee_id = $2 AND status = 'pending'", [groupId, targetId]);
      }
      return { groupId, userId: targetId, status };
    });
  }

  async setGroupMemberRole(ownerId: string, groupId: string, targetId: string, raw: unknown) {
    uuidField(groupId, 'groupId');
    uuidField(targetId, 'targetId');
    const role = asRecord(raw).role;
    if (role !== 'moderator' && role !== 'member') throw new DomainError('VALIDATION_FAILED', 'role must be moderator or member.');
    return this.txn(async (tx) => {
      const owner = await this.requireGroupRole(tx, groupId, ownerId);
      if (!canOwnGroup(owner.role, owner.status)) throw new DomainError('FORBIDDEN', 'Only the community owner may assign roles.');
      if (ownerId === targetId) throw new DomainError('CONFLICT', 'The owner role cannot be changed.');
      const target = await this.requireGroupRole(tx, groupId, targetId);
      if (target.status !== 'active') throw new DomainError('NOT_FOUND', 'This member is unavailable.');
      if (target.role === 'owner') throw new DomainError('FORBIDDEN', 'The community owner role cannot be changed.');
      await tx.query('UPDATE content_group_members SET role = $3, updated_at = now() WHERE group_id = $1 AND user_id = $2', [groupId, targetId, role]);
      return { groupId, userId: targetId, role };
    });
  }

  // ---------- Drafts and media-gated publishing ----------

  private draftView(row: DraftRow) {
    return {
      id: row.id,
      kind: row.kind,
      body: row.body,
      visibility: row.visibility,
      groupId: row.group_id,
      mediaIds: parseStoredMedia(row.media_ids),
      clientKey: row.client_key,
      status: row.status,
      publishedEntityId: row.published_entity_id,
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
    };
  }

  async saveDraft(ownerId: string, raw: unknown, draftId?: string) {
    const input = validateDraftInput(raw);
    if (input.groupId !== null) await this.assertGroupPosting(input.groupId, ownerId);
    if (draftId !== undefined) {
      uuidField(draftId, 'draftId');
      return this.updateDraft(ownerId, draftId, raw);
    }
    if (input.clientKey) {
      const existing = await this.txn(async (tx) => {
        const result = await tx.query<DraftRow>(
          "SELECT * FROM content_drafts WHERE owner_id = $1 AND client_key = $2 AND status = 'draft'",
          [ownerId, input.clientKey],
        );
        return result.rows[0] ?? null;
      });
      if (existing) return this.draftView(existing);
    }
    const id = randomUUID();
    await this.txn((tx) =>
      tx.query(
        `INSERT INTO content_drafts (id, owner_id, client_key, kind, body, visibility, group_id, media_ids, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'draft')`,
        [id, ownerId, input.clientKey, input.kind, input.body, input.visibility, input.groupId, JSON.stringify(input.mediaIds)],
      ),
    );
    return this.getDraft(ownerId, id);
  }

  async updateDraft(ownerId: string, draftId: string, raw: unknown) {
    uuidField(draftId, 'draftId');
    return this.txn(async (tx) => {
      const result = await tx.query<DraftRow>('SELECT * FROM content_drafts WHERE id = $1 FOR UPDATE', [draftId]);
      const row = result.rows[0];
      if (!row || row.owner_id !== ownerId || row.status !== 'draft') {
        throw new DomainError('NOT_FOUND', 'This draft is unavailable.');
      }
      const input = validateDraftUpdateInput(raw, draftInputFromRow(row));
      if (input.groupId !== null) {
        const group = await tx.query<GroupRow>("SELECT * FROM content_groups WHERE id = $1 AND status = 'active'", [input.groupId]);
        if (!group.rows[0]) throw new DomainError('NOT_FOUND', 'This community is unavailable.');
        const member = await this.requireGroupRole(tx, input.groupId, ownerId);
        if (member.status !== 'active') throw new DomainError('FORBIDDEN', 'Only active community members may draft there.');
      }
      const updated = await tx.query<DraftRow>(
        `UPDATE content_drafts
            SET kind = $2, body = $3, visibility = $4, group_id = $5, media_ids = $6::jsonb, updated_at = now()
          WHERE id = $1 RETURNING *`,
        [draftId, input.kind, input.body, input.visibility, input.groupId, JSON.stringify(input.mediaIds)],
      );
      return this.draftView(updated.rows[0] as DraftRow);
    });
  }

  async getDraft(ownerId: string, draftId: string) {
    uuidField(draftId, 'draftId');
    return this.txn(async (tx) => {
      const result = await tx.query<DraftRow>('SELECT * FROM content_drafts WHERE id = $1 AND owner_id = $2', [draftId, ownerId]);
      const row = result.rows[0];
      if (!row || row.status === 'discarded') throw new DomainError('NOT_FOUND', 'This draft is unavailable.');
      return this.draftView(row);
    });
  }

  async listDrafts(ownerId: string, rawLimit?: unknown) {
    const limit = boundedLimit(rawLimit);
    return this.txn(async (tx) => {
      const result = await tx.query<DraftRow>(
        "SELECT * FROM content_drafts WHERE owner_id = $1 AND status = 'draft' ORDER BY updated_at DESC, id DESC LIMIT $2",
        [ownerId, limit],
      );
      return { items: result.rows.map((row) => this.draftView(row)), limit };
    });
  }

  async discardDraft(ownerId: string, draftId: string) {
    uuidField(draftId, 'draftId');
    return this.txn(async (tx) => {
      const result = await tx.query<DraftRow>("SELECT * FROM content_drafts WHERE id = $1 AND owner_id = $2 AND status = 'draft'", [draftId, ownerId]);
      if (!result.rows[0]) throw new DomainError('NOT_FOUND', 'This draft is unavailable.');
      await tx.query("UPDATE content_drafts SET status = 'discarded', updated_at = now() WHERE id = $1", [draftId]);
      return { draftId, status: 'discarded' as const };
    });
  }

  async publishDraft(ownerId: string, draftId: string) {
    uuidField(draftId, 'draftId');
    const draftRow = await this.txn(async (tx) => {
      const result = await tx.query<DraftRow>('SELECT * FROM content_drafts WHERE id = $1 AND owner_id = $2', [draftId, ownerId]);
      return result.rows[0] ?? null;
    });
    if (!draftRow) throw new DomainError('NOT_FOUND', 'This draft is unavailable.');
    if (draftRow.status === 'discarded') throw new DomainError('CONFLICT', 'A discarded draft cannot be published.');
    if (draftRow.status === 'published' && draftRow.published_entity_id) {
      return draftRow.kind === 'post'
        ? { draftId, kind: 'post' as const, entity: await this.getPost(ownerId, draftRow.published_entity_id) }
        : { draftId, kind: 'story' as const, entity: await this.getStory(ownerId, draftRow.published_entity_id) };
    }
    await this.assertUgcPolicyAccepted(ownerId);
    const input = validateDraftInput(draftInputFromRow(draftRow));
    await this.media.assertReadyOwned(ownerId, input.mediaIds);
    if (input.groupId !== null) await this.assertGroupPosting(input.groupId, ownerId);

    const published = await this.txn(async (tx) => {
      const lockedResult = await tx.query<DraftRow>('SELECT * FROM content_drafts WHERE id = $1 AND owner_id = $2 FOR UPDATE', [draftId, ownerId]);
      const locked = lockedResult.rows[0];
      if (!locked) throw new DomainError('NOT_FOUND', 'This draft is unavailable.');
      if (locked.status === 'discarded') throw new DomainError('CONFLICT', 'A discarded draft cannot be published.');
      if (locked.status === 'published' && locked.published_entity_id) {
        return { kind: locked.kind, entityId: locked.published_entity_id };
      }
      const entityId = randomUUID();
      if (locked.kind === 'post') {
        const validated = validatePostInput({
          body: locked.body,
          visibility: locked.visibility,
          groupId: locked.group_id,
          mediaIds: parseStoredMedia(locked.media_ids),
        });
        await tx.query(
          `INSERT INTO content_posts (id, author_id, group_id, source_draft_id, body, visibility, status)
           VALUES ($1, $2, $3, $4, $5, $6, 'active')`,
          [entityId, ownerId, validated.groupId, draftId, validated.body, validated.visibility],
        );
        await this.writePostRelations(tx, entityId, validated.mediaIds, validated.hashtags, validated.mentions);
      } else {
        const validated = validateStoryInput({
          body: locked.body,
          visibility: locked.visibility,
          mediaIds: parseStoredMedia(locked.media_ids),
        });
        await tx.query(
          'INSERT INTO content_stories (id, author_id, body, visibility, expires_at) VALUES ($1, $2, $3, $4, $5)',
          [entityId, ownerId, validated.body, validated.visibility, storyExpiresAt()],
        );
        for (let index = 0; index < validated.mediaIds.length; index += 1) {
          await tx.query('INSERT INTO content_story_media (story_id, media_id, position) VALUES ($1, $2, $3)', [entityId, validated.mediaIds[index], index]);
        }
      }
      await tx.query(
        "UPDATE content_drafts SET status = 'published', published_entity_id = $2, updated_at = now() WHERE id = $1",
        [draftId, entityId],
      );
      return { kind: locked.kind, entityId };
    });
    return published.kind === 'post'
      ? { draftId, kind: 'post' as const, entity: await this.getPost(ownerId, published.entityId) }
      : { draftId, kind: 'story' as const, entity: await this.getStory(ownerId, published.entityId) };
  }

  // ---------- Reporting and moderation ----------

  async reportContent(reporterId: string, raw: unknown) {
    const input = asRecord(raw);
    const targetKind = input.targetKind;
    if (targetKind !== 'post' && targetKind !== 'comment' && targetKind !== 'story' && targetKind !== 'group' && targetKind !== 'profile') {
      throw new DomainError('VALIDATION_FAILED', 'targetKind is not supported.');
    }
    const targetId = uuidField(input.targetId, 'targetId');
    const reason = input.reason;
    if (reason !== 'spam' && reason !== 'harassment' && reason !== 'hate' && reason !== 'sexual' && reason !== 'violence' && reason !== 'misinformation' && reason !== 'other') {
      throw new DomainError('VALIDATION_FAILED', 'reason is not supported.');
    }
    const details = typeof input.details === 'string' ? input.details.trim() : '';
    if (details.length > 500) throw new DomainError('VALIDATION_FAILED', 'details must be at most 500 characters.');
    if (targetKind === 'post') await this.requireVisiblePost(reporterId, targetId);
    if (targetKind === 'story') await this.requireVisibleStory(reporterId, targetId);
    if (targetKind === 'group') await this.getGroup(reporterId, targetId);
    if (targetKind === 'profile') {
      if (targetId === reporterId) throw new DomainError('VALIDATION_FAILED', 'You cannot report your own profile.');
      if (!(await this.social.profileExists(targetId))) throw new DomainError('NOT_FOUND', 'This profile is unavailable.');
    }
    if (targetKind === 'comment') {
      const exists = await this.txn(async (tx) => {
        const result = await tx.query<{ post_id: string }>("SELECT post_id FROM content_post_comments WHERE id = $1 AND status = 'active'", [targetId]);
        return result.rows[0]?.post_id ?? null;
      });
      if (!exists) throw new DomainError('NOT_FOUND', 'This comment is unavailable.');
      await this.requireVisiblePost(reporterId, exists);
    }
    const reportId = randomUUID();
    await this.txn((tx) =>
      tx.query(
        `INSERT INTO content_reports (id, reporter_id, target_kind, target_id, reason, details, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'open')`,
        [reportId, reporterId, targetKind, targetId, reason, details],
      ),
    );
    return { id: reportId, targetKind, targetId, reason, status: 'open' as const };
  }

  private requireModeratorRole(role: unknown): 'admin' | 'support' {
    if (role !== 'admin' && role !== 'support') throw new DomainError('FORBIDDEN', 'Moderator access is required.');
    return role;
  }

  async listReports(role: unknown, rawLimit?: unknown) {
    this.requireModeratorRole(role);
    const limit = boundedLimit(rawLimit, 50, 100);
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; reporter_id: string; target_kind: string; target_id: string; reason: string; details: string; status: string; created_at: Date | string; reviewed_by: string | null; review_reason: string | null; reviewed_at: Date | string | null }>(
        "SELECT id, reporter_id, target_kind, target_id, reason, details, status, created_at, reviewed_by, review_reason, reviewed_at FROM content_reports WHERE status = 'open' ORDER BY created_at ASC LIMIT $1",
        [limit],
      );
      return {
        items: result.rows.map((row) => ({
          id: row.id,
          reporterId: row.reporter_id,
          targetKind: row.target_kind,
          targetId: row.target_id,
          reason: row.reason,
          details: row.details,
          status: row.status,
          createdAt: iso(row.created_at),
          reviewedBy: row.reviewed_by,
          reviewReason: row.review_reason,
          reviewedAt: row.reviewed_at === null ? null : iso(row.reviewed_at),
        })),
        limit,
      };
    });
  }

  async listModerationAudit(role: unknown, rawLimit?: unknown) {
    this.requireModeratorRole(role);
    const limit = boundedLimit(rawLimit, 50, 100);
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; report_id: string; appeal_id: string | null; moderator_id: string; decision: string; reason: string; decided_at: Date | string }>(
        'SELECT id, report_id, appeal_id, moderator_id, decision, reason, decided_at FROM content_moderation_audit ORDER BY decided_at DESC, id DESC LIMIT $1',
        [limit],
      );
      return {
        items: result.rows.map((row) => ({
          id: row.id,
          reportId: row.report_id,
          appealId: row.appeal_id,
          moderatorId: row.moderator_id,
          decision: row.decision,
          reason: row.reason,
          decidedAt: iso(row.decided_at),
        })),
        limit,
      };
    });
  }

  async reviewReport(reportId: string, moderatorId: string, role: unknown, raw: unknown) {
    this.requireModeratorRole(role);
    uuidField(moderatorId, 'moderatorId');
    uuidField(reportId, 'reportId');
    const input = asRecord(raw);
    const action = input.action;
    if (action !== 'reviewed' && action !== 'dismissed' && action !== 'remove') {
      throw new DomainError('VALIDATION_FAILED', 'action must be reviewed, dismissed or remove.');
    }
    const reason = boundedModerationText(input.reason, 'reason', 500);
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; target_kind: string; target_id: string; status: string }>(
        'SELECT id, target_kind, target_id, status FROM content_reports WHERE id = $1 FOR UPDATE',
        [reportId],
      );
      const report = result.rows[0];
      if (!report || report.status !== 'open') throw new DomainError('NOT_FOUND', 'This report is unavailable.');
      if (action === 'remove') {
        if (report.target_kind === 'post') {
          await tx.query("UPDATE content_posts SET status = 'removed', updated_at = now() WHERE id = $1", [report.target_id]);
        } else if (report.target_kind === 'comment') {
          await tx.query("UPDATE content_post_comments SET status = 'removed', updated_at = now() WHERE id = $1", [report.target_id]);
        } else if (report.target_kind === 'story') {
          await tx.query('UPDATE content_stories SET deleted_at = now(), updated_at = now() WHERE id = $1', [report.target_id]);
        } else if (report.target_kind === 'group') {
          await tx.query("UPDATE content_groups SET status = 'suspended', updated_at = now() WHERE id = $1", [report.target_id]);
        } else if (report.target_kind === 'profile') {
          // Profiles owns its persistence; Content only requests the policy action.
          await this.social.restrictProfileVisibility(report.target_id);
        }
      }
      const status = action === 'dismissed' ? 'dismissed' : 'reviewed';
      await tx.query(
        'UPDATE content_reports SET status = $2, reviewed_at = now(), reviewed_by = $3, review_reason = $4 WHERE id = $1',
        [reportId, status, moderatorId, reason],
      );
      const audit = await tx.query<{ decided_at: Date | string }>(
        'INSERT INTO content_moderation_audit (id, report_id, appeal_id, moderator_id, decision, reason) VALUES ($1, $2, NULL, $3, $4, $5) RETURNING decided_at',
        [randomUUID(), reportId, moderatorId, action, reason],
      );
      const decidedAt = audit.rows[0]?.decided_at ?? new Date().toISOString();
      return { reportId, targetKind: report.target_kind, targetId: report.target_id, status, action, moderatorId, reason, decidedAt: iso(decidedAt) };
    });
  }

  async submitAppeal(appellantId: string, reportId: string, raw: unknown) {
    uuidField(appellantId, 'appellantId');
    uuidField(reportId, 'reportId');
    const statement = boundedModerationText(asRecord(raw).statement, 'statement', 1000);
    return this.txn(async (tx) => {
      const reportResult = await tx.query<{ id: string; reporter_id: string | null; target_kind: string; target_id: string; status: string }>(
        'SELECT id, reporter_id, target_kind, target_id, status FROM content_reports WHERE id = $1 FOR UPDATE',
        [reportId],
      );
      const report = reportResult.rows[0];
      if (!report) throw new DomainError('NOT_FOUND', 'This report is unavailable.');
      let targetOwnerId: string | null = null;
      if (report.target_kind === 'post') {
        const owner = await tx.query<{ owner_id: string }>('SELECT author_id AS owner_id FROM content_posts WHERE id = $1', [report.target_id]);
        targetOwnerId = owner.rows[0]?.owner_id ?? null;
      } else if (report.target_kind === 'comment') {
        const owner = await tx.query<{ owner_id: string }>('SELECT author_id AS owner_id FROM content_post_comments WHERE id = $1', [report.target_id]);
        targetOwnerId = owner.rows[0]?.owner_id ?? null;
      } else if (report.target_kind === 'story') {
        const owner = await tx.query<{ owner_id: string }>('SELECT author_id AS owner_id FROM content_stories WHERE id = $1', [report.target_id]);
        targetOwnerId = owner.rows[0]?.owner_id ?? null;
      } else if (report.target_kind === 'group') {
        const owner = await tx.query<{ owner_id: string }>('SELECT owner_id FROM content_groups WHERE id = $1', [report.target_id]);
        targetOwnerId = owner.rows[0]?.owner_id ?? null;
      } else if (report.target_kind === 'profile') {
        targetOwnerId = report.target_id;
      }

      if (report.reporter_id !== appellantId && targetOwnerId !== appellantId) {
        throw new DomainError('FORBIDDEN', 'Only the reporter or the affected content owner may appeal.');
      }
      if (report.status === 'open') throw new DomainError('CONFLICT', 'Only moderation decisions can be appealed.');
      const existing = await tx.query<{ id: string }>(
        "SELECT id FROM content_moderation_appeals WHERE report_id = $1 AND appellant_id = $2 AND status IN ('submitted', 'under_review')",
        [reportId, appellantId],
      );
      if (existing.rows[0]) throw new DomainError('CONFLICT', 'An active appeal already exists for this case.');
      const appealId = randomUUID();
      const inserted = await tx.query<{ created_at: Date | string }>(
        'INSERT INTO content_moderation_appeals (id, report_id, appellant_id, statement) VALUES ($1, $2, $3, $4) RETURNING created_at',
        [appealId, reportId, appellantId, statement],
      );
      return {
        id: appealId,
        reportId,
        appellantId,
        statement,
        status: 'submitted' as const,
        resolution: null,
        reviewerId: null,
        resolvedBy: null,
        resolvedAt: null,
        createdAt: iso(inserted.rows[0]?.created_at ?? new Date().toISOString()),
      };
    });
  }

  async listMyModerationCases(userId: string, rawLimit?: unknown) {
    uuidField(userId, 'userId');
    const limit = boundedLimit(rawLimit, 20, 50);
    return this.txn(async (tx) => {
      const result = await tx.query<{
        id: string; target_kind: string; target_id: string; reason: string;
        status: string; review_reason: string | null; reviewed_at: Date | string | null;
        created_at: Date | string;
      }>(
        `SELECT r.id, r.target_kind, r.target_id, r.reason, r.status, r.review_reason, r.reviewed_at, r.created_at
           FROM content_reports r
           LEFT JOIN content_posts p ON r.target_kind = 'post' AND p.id = r.target_id
           LEFT JOIN content_post_comments c ON r.target_kind = 'comment' AND c.id = r.target_id
           LEFT JOIN content_stories s ON r.target_kind = 'story' AND s.id = r.target_id
           LEFT JOIN content_groups g ON r.target_kind = 'group' AND g.id = r.target_id
           LEFT JOIN profiles pr ON r.target_kind = 'profile' AND pr.user_id = r.target_id
          WHERE r.status IN ('reviewed', 'dismissed')
            AND (r.reporter_id = $1 OR p.author_id = $1 OR c.author_id = $1 OR s.author_id = $1 OR g.owner_id = $1 OR pr.user_id = $1)
          ORDER BY r.reviewed_at DESC NULLS LAST, r.created_at DESC, r.id DESC
          LIMIT $2`,
        [userId, limit],
      );
      return {
        items: result.rows.map((row) => ({
          reportId: row.id,
          targetKind: row.target_kind,
          targetId: row.target_id,
          reason: row.reason,
          status: row.status,
          reviewReason: row.review_reason,
          reviewedAt: row.reviewed_at === null ? null : iso(row.reviewed_at),
          createdAt: iso(row.created_at),
        })),
        limit,
      };
    });
  }

  async listMyAppeals(appellantId: string, rawLimit?: unknown) {
    uuidField(appellantId, 'appellantId');
    const limit = boundedLimit(rawLimit, 20, 50);
    return this.txn(async (tx) => {
      const result = await tx.query<{
        id: string; report_id: string; statement: string; status: string;
        resolution: string | null; resolved_at: Date | string | null;
        created_at: Date | string; updated_at: Date | string;
      }>(
        'SELECT id, report_id, statement, status, resolution, resolved_at, created_at, updated_at FROM content_moderation_appeals WHERE appellant_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2',
        [appellantId, limit],
      );
      return {
        items: result.rows.map((row) => ({
          id: row.id,
          reportId: row.report_id,
          statement: row.statement,
          status: row.status,
          resolution: row.resolution,
          resolvedAt: row.resolved_at === null ? null : iso(row.resolved_at),
          createdAt: iso(row.created_at),
          updatedAt: iso(row.updated_at),
        })),
        limit,
      };
    });
  }

  async listAppeals(role: unknown, options: { readonly status?: unknown; readonly limit?: unknown } = {}) {
    this.requireModeratorRole(role);
    const limit = boundedLimit(options.limit, 50, 100);
    const statuses = ['submitted', 'under_review', 'upheld', 'overturned', 'dismissed'] as const;
    let status: string | null = null;
    if (options.status !== undefined && options.status !== null && options.status !== '') {
      if (typeof options.status !== 'string' || !(statuses as readonly string[]).includes(options.status)) {
        throw new DomainError('VALIDATION_FAILED', 'status is invalid.');
      }
      status = options.status;
    }
    return this.txn(async (tx) => {
      const params: unknown[] = [];
      let clause = '';
      if (status) {
        params.push(status);
        clause = ` WHERE status = $${params.length}`;
      }
      params.push(limit);
      const result = await tx.query<{ id: string; report_id: string; appellant_id: string | null; statement: string; status: string; resolution: string | null; reviewer_id: string | null; resolved_by: string | null; resolved_at: Date | string | null; created_at: Date | string; updated_at: Date | string }>(
        `SELECT id, report_id, appellant_id, statement, status, resolution, reviewer_id, resolved_by, resolved_at, created_at, updated_at FROM content_moderation_appeals${clause} ORDER BY created_at ASC LIMIT $${params.length}`,
        params,
      );
      return {
        items: result.rows.map((row) => ({
          id: row.id,
          reportId: row.report_id,
          appellantId: row.appellant_id,
          statement: row.statement,
          status: row.status,
          resolution: row.resolution,
          reviewerId: row.reviewer_id,
          resolvedBy: row.resolved_by,
          resolvedAt: row.resolved_at === null ? null : iso(row.resolved_at),
          createdAt: iso(row.created_at),
          updatedAt: iso(row.updated_at),
        })),
        limit,
      };
    });
  }

  async reviewAppeal(appealId: string, moderatorId: string, role: unknown, raw: unknown) {
    this.requireModeratorRole(role);
    uuidField(appealId, 'appealId');
    uuidField(moderatorId, 'moderatorId');
    const input = asRecord(raw);
    const action = input.action;
    if (action !== 'under_review' && action !== 'upheld' && action !== 'overturned' && action !== 'dismissed') {
      throw new DomainError('VALIDATION_FAILED', 'action must be under_review, upheld, overturned or dismissed.');
    }
    const reason = boundedModerationText(input.reason, 'reason', 500);
    const finalDecision = action !== 'under_review';
    return this.txn(async (tx) => {
      const result = await tx.query<{ id: string; report_id: string; status: string; target_kind: string; target_id: string }>(
        'SELECT a.id, a.report_id, a.appellant_id, a.status, r.target_kind, r.target_id FROM content_moderation_appeals a JOIN content_reports r ON r.id = a.report_id WHERE a.id = $1 FOR UPDATE OF a',
        [appealId],
      );
      const appeal = result.rows[0];
      if (!appeal) throw new DomainError('NOT_FOUND', 'This appeal is unavailable.');
      if (appeal.status !== 'submitted' && appeal.status !== 'under_review') throw new DomainError('CONFLICT', 'This appeal has already been resolved.');
      if (action === 'under_review' && appeal.status !== 'submitted') throw new DomainError('CONFLICT', 'This appeal is already under review.');
      if (action === 'overturned') {
        const prior = await tx.query<{ decision: string }>(
          'SELECT decision FROM content_moderation_audit WHERE report_id = $1 AND appeal_id IS NULL ORDER BY decided_at DESC LIMIT 1',
          [appeal.report_id],
        );
        if (prior.rows[0]?.decision === 'remove') {
          if (appeal.target_kind === 'post') {
            await tx.query("UPDATE content_posts SET status = 'active', updated_at = now() WHERE id = $1 AND status = 'removed'", [appeal.target_id]);
          } else if (appeal.target_kind === 'comment') {
            await tx.query("UPDATE content_post_comments SET status = 'active', updated_at = now() WHERE id = $1 AND status = 'removed'", [appeal.target_id]);
          } else if (appeal.target_kind === 'story') {
            await tx.query('UPDATE content_stories SET deleted_at = NULL, updated_at = now() WHERE id = $1 AND deleted_at IS NOT NULL', [appeal.target_id]);
          } else {
            await tx.query("UPDATE content_groups SET status = 'active', updated_at = now() WHERE id = $1 AND status = 'suspended'", [appeal.target_id]);
          }
        }
      }
      const decision = `appeal_${action}`;
      const audit = await tx.query<{ decided_at: Date | string }>(
        'INSERT INTO content_moderation_audit (id, report_id, appeal_id, moderator_id, decision, reason) VALUES ($1, $2, $3, $4, $5, $6) RETURNING decided_at',
        [randomUUID(), appeal.report_id, appealId, moderatorId, decision, reason],
      );
      if (finalDecision) {
        await tx.query(
          'UPDATE content_moderation_appeals SET status = $2, reviewer_id = $3, resolved_by = $3, resolution = $4, resolved_at = now(), updated_at = now() WHERE id = $1',
          [appealId, action, moderatorId, reason],
        );
      } else {
        await tx.query(
          'UPDATE content_moderation_appeals SET status = $2, reviewer_id = $3, updated_at = now() WHERE id = $1',
          [appealId, action, moderatorId],
        );
      }
      return {
        appealId,
        reportId: appeal.report_id,
        status: action,
        action,
        resolution: finalDecision ? reason : null,
        reviewerId: moderatorId,
        resolvedBy: finalDecision ? moderatorId : null,
        decidedAt: iso(audit.rows[0]?.decided_at ?? new Date().toISOString()),
      };
    });
  }
}

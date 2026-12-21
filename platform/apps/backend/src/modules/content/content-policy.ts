import { DomainError } from '../../platform/errors/domain-error';

export type PostVisibility = 'public' | 'followers' | 'private' | 'group';
export type StoryVisibility = 'public' | 'followers' | 'private';
export type ReactionKind = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';
export type GroupVisibility = 'public' | 'private';
export type GroupJoinPolicy = 'open' | 'request' | 'invite';
export type GroupRole = 'owner' | 'moderator' | 'member';
export type GroupMemberStatus = 'active' | 'banned';

export const POST_VISIBILITIES: readonly PostVisibility[] = ['public', 'followers', 'private', 'group'];
export const STORY_VISIBILITIES: readonly StoryVisibility[] = ['public', 'followers', 'private'];
export const REACTION_KINDS: readonly ReactionKind[] = ['like', 'love', 'haha', 'wow', 'sad', 'angry'];
export const GROUP_VISIBILITIES: readonly GroupVisibility[] = ['public', 'private'];
export const GROUP_JOIN_POLICIES: readonly GroupJoinPolicy[] = ['open', 'request', 'invite'];
export const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HASHTAG = /(?:^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]{1,50})/gu;
const MENTION = /(?:^|[^\w])@([a-z0-9._]{3,30})/gi;

export interface PostInput {
  readonly body: string;
  readonly visibility: PostVisibility;
  readonly groupId: string | null;
  readonly mediaIds: readonly string[];
  readonly hashtags: readonly string[];
  readonly mentions: readonly string[];
}

export interface StoryInput {
  readonly body: string;
  readonly visibility: StoryVisibility;
  readonly mediaIds: readonly string[];
}

export interface GroupInput {
  readonly name: string;
  readonly description: string;
  readonly visibility: GroupVisibility;
  readonly joinPolicy: GroupJoinPolicy;
}

export interface DraftInput {
  readonly kind: 'post' | 'story';
  readonly body: string;
  readonly visibility: PostVisibility;
  readonly groupId: string | null;
  readonly mediaIds: readonly string[];
  readonly clientKey: string | null;
}

function recordOf(raw: unknown): Record<string, unknown> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new DomainError('VALIDATION_FAILED', 'A request body object is required.');
  }
  return raw as Record<string, unknown>;
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

function requiredUuid(value: unknown, field: string): string {
  if (!isUuid(value)) throw new DomainError('VALIDATION_FAILED', `${field} must be a valid identifier.`);
  return value;
}

function text(value: unknown, field: string, max: number, min: number): string {
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', `${field} must be text.`);
  if (value.includes('\0')) throw new DomainError('VALIDATION_FAILED', `${field} contains invalid characters.`);
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw new DomainError('VALIDATION_FAILED', `${field} must be between ${min} and ${max} characters.`);
  }
  return trimmed;
}

function optionalText(value: unknown, field: string, max: number): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', `${field} must be text.`);
  if (value.includes('\0')) throw new DomainError('VALIDATION_FAILED', `${field} contains invalid characters.`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new DomainError('VALIDATION_FAILED', `${field} must be at most ${max} characters.`);
  return trimmed;
}

function enumValue<T extends string>(value: unknown, allowed: readonly T[], fallback: T, field: string): T {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) {
    throw new DomainError('VALIDATION_FAILED', `${field} is not supported.`);
  }
  return value as T;
}

export function parseMediaIds(value: unknown, maximum = 10): readonly string[] {
  if (value === undefined || value === null) return Object.freeze([]);
  if (!Array.isArray(value)) throw new DomainError('VALIDATION_FAILED', 'mediaIds must be an array.');
  if (value.length > maximum) {
    throw new DomainError('VALIDATION_FAILED', `At most ${maximum} media items are allowed.`);
  }
  const ids: string[] = [];
  for (const item of value) {
    if (!isUuid(item)) throw new DomainError('VALIDATION_FAILED', 'Each media identifier must be valid.');
    if (ids.includes(item)) throw new DomainError('VALIDATION_FAILED', 'Duplicate media items are not allowed.');
    ids.push(item);
  }
  return Object.freeze(ids);
}

export function extractHashtags(body: string): readonly string[] {
  const tags: string[] = [];
  for (const match of body.matchAll(HASHTAG)) {
    const value = match[1]?.toLocaleLowerCase('en-US');
    if (value === undefined) continue;
    if (!tags.includes(value)) tags.push(value);
  }
  if (tags.length > 20) throw new DomainError('VALIDATION_FAILED', 'A post may contain at most 20 hashtags.');
  for (const tag of tags) {
    if (tag.length > 50) throw new DomainError('VALIDATION_FAILED', 'A hashtag is too long.');
  }
  return Object.freeze(tags);
}

export function extractMentions(body: string): readonly string[] {
  const names: string[] = [];
  for (const match of body.matchAll(MENTION)) {
    const value = match[1]?.toLowerCase();
    if (value === undefined) continue;
    if (!names.includes(value)) names.push(value);
  }
  if (names.length > 20) throw new DomainError('VALIDATION_FAILED', 'A post may mention at most 20 accounts.');
  return Object.freeze(names);
}

function visibilityWithGroup(
  rawVisibility: unknown,
  rawGroupId: unknown,
  allowed: readonly PostVisibility[],
): { visibility: PostVisibility; groupId: string | null } {
  const visibility = enumValue(rawVisibility, allowed, 'public', 'visibility');
  if (rawGroupId !== undefined && rawGroupId !== null) {
    if (visibility !== 'group') throw new DomainError('VALIDATION_FAILED', 'Only group posts may target a group.');
    return { visibility, groupId: requiredUuid(rawGroupId, 'groupId') };
  }
  if (visibility === 'group') throw new DomainError('VALIDATION_FAILED', 'A group post requires a groupId.');
  return { visibility, groupId: null };
}

export function validatePostInput(raw: unknown): PostInput {
  const input = recordOf(raw);
  const body = optionalText(input.body, 'body', 2000);
  const mediaIds = parseMediaIds(input.mediaIds, 10);
  if (body.length === 0 && mediaIds.length === 0) {
    throw new DomainError('VALIDATION_FAILED', 'A post needs text or at least one media item.');
  }
  const { visibility, groupId } = visibilityWithGroup(input.visibility, input.groupId, POST_VISIBILITIES);
  return Object.freeze({
    body,
    visibility,
    groupId,
    mediaIds,
    hashtags: extractHashtags(body),
    mentions: extractMentions(body),
  });
}

export function validateCommentInput(raw: unknown): string {
  const input = recordOf(raw);
  return text(input.body, 'comment', 500, 1);
}

export function validateReactionKind(raw: unknown): ReactionKind {
  const input = recordOf(raw);
  return enumValue(input.reaction, REACTION_KINDS, 'like', 'reaction');
}

export function validateStoryInput(raw: unknown): StoryInput {
  const input = recordOf(raw);
  const body = optionalText(input.body, 'body', 200);
  const mediaIds = parseMediaIds(input.mediaIds, 5);
  if (body.length === 0 && mediaIds.length === 0) {
    throw new DomainError('VALIDATION_FAILED', 'A story needs text or at least one media item.');
  }
  const visibility = enumValue(input.visibility, STORY_VISIBILITIES, 'public', 'visibility');
  return Object.freeze({ body, visibility, mediaIds });
}

export function validateStoryReplyInput(raw: unknown): string {
  const input = recordOf(raw);
  return text(input.body, 'reply', 300, 1);
}

export function validateGroupInput(raw: unknown): GroupInput {
  const input = recordOf(raw);
  return Object.freeze({
    name: text(input.name, 'group name', 80, 3),
    description: optionalText(input.description, 'group description', 500),
    visibility: enumValue(input.visibility, GROUP_VISIBILITIES, 'public', 'visibility'),
    joinPolicy: enumValue(input.joinPolicy, GROUP_JOIN_POLICIES, 'open', 'joinPolicy'),
  });
}

export function validateDraftInput(raw: unknown): DraftInput {
  const input = recordOf(raw);
  const kind = enumValue(input.kind, ['post', 'story'] as const, 'post', 'kind');
  if (kind === 'story') {
    if (input.groupId !== undefined && input.groupId !== null) {
      throw new DomainError('VALIDATION_FAILED', 'Stories cannot target a group.');
    }
    const visibility = enumValue(input.visibility, STORY_VISIBILITIES, 'public', 'visibility');
    const body = optionalText(input.body, 'body', 200);
    const mediaIds = parseMediaIds(input.mediaIds, 5);
    if (body.length === 0 && mediaIds.length === 0) {
      throw new DomainError('VALIDATION_FAILED', 'A story needs text or at least one media item.');
    }
    return Object.freeze({ kind, body, visibility, groupId: null, mediaIds, clientKey: clientKeyOf(input.clientKey) });
  }
  const post = validatePostInput(input);
  return Object.freeze({
    kind,
    body: post.body,
    visibility: post.visibility,
    groupId: post.groupId,
    mediaIds: post.mediaIds,
    clientKey: clientKeyOf(input.clientKey),
  });
}

export function validateDraftUpdateInput(raw: unknown, existing: DraftInput): DraftInput {
  const patch = recordOf(raw);
  const merged: Record<string, unknown> = {
    kind: patch.kind ?? existing.kind,
    body: patch.body ?? existing.body,
    visibility: patch.visibility ?? existing.visibility,
    mediaIds: patch.mediaIds ?? existing.mediaIds,
    groupId: 'groupId' in patch ? patch.groupId : existing.groupId,
    clientKey: existing.clientKey,
  };
  return validateDraftInput(merged);
}

function clientKeyOf(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > 128 || !/^[A-Za-z0-9._:-]+$/.test(value)) {
    throw new DomainError('VALIDATION_FAILED', 'clientKey is invalid.');
  }
  return value;
}

export function storyExpiresAt(now: Date = new Date()): Date {
  return new Date(now.getTime() + STORY_LIFETIME_MS);
}

export function isStoryActive(expiresAt: Date | string, deletedAt: Date | string | null, nowMs = Date.now()): boolean {
  if (deletedAt !== null) return false;
  const expires = expiresAt instanceof Date ? expiresAt.getTime() : Date.parse(expiresAt);
  return Number.isFinite(expires) && expires > nowMs;
}

export interface ViewerRelationship {
  readonly viewerId: string;
  readonly authorId: string;
  readonly blocked: boolean;
  readonly viewerFollowsAuthor: boolean;
  readonly activeGroupMember: boolean;
}

/** Single privacy decision for posts, stories and group content. */
export function canViewContent(
  visibility: PostVisibility | StoryVisibility,
  relationship: ViewerRelationship,
): boolean {
  if (relationship.viewerId === relationship.authorId) return true;
  if (relationship.blocked) return false;
  switch (visibility) {
    case 'public': return true;
    case 'followers': return relationship.viewerFollowsAuthor;
    case 'group': return relationship.activeGroupMember;
    case 'private': return false;
  }
}

export function canModerateContent(
  viewerId: string,
  authorId: string,
  groupRole: GroupRole | null,
  groupStatus: GroupMemberStatus | null,
): boolean {
  if (viewerId === authorId) return true;
  return groupStatus === 'active' && (groupRole === 'owner' || groupRole === 'moderator');
}

export function canManageGroup(role: GroupRole | null, status: GroupMemberStatus | null): boolean {
  return status === 'active' && (role === 'owner' || role === 'moderator');
}

export function canOwnGroup(role: GroupRole | null, status: GroupMemberStatus | null): boolean {
  return status === 'active' && role === 'owner';
}

export function joinDisposition(policy: GroupJoinPolicy): 'active' | 'pending' | 'invite_required' {
  if (policy === 'open') return 'active';
  if (policy === 'request') return 'pending';
  return 'invite_required';
}

export function normalizeGroupSearch(raw: unknown): string | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== 'string') throw new DomainError('VALIDATION_FAILED', 'search must be text.');
  const value = raw.trim().toLocaleLowerCase('en-US');
  if (value.length === 0) return null;
  if (value.length > 80) throw new DomainError('VALIDATION_FAILED', 'search must be at most 80 characters.');
  return value;
}

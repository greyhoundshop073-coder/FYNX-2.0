import { IdentityApiError, type IdentityApiOptions } from './identity';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export type ContentVisibility = 'public' | 'followers' | 'private' | 'group';
export type ReactionKind = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';
export type StoryVisibility = 'public' | 'followers' | 'private';
export type GroupVisibility = 'public' | 'private';
export type GroupJoinPolicy = 'open' | 'request' | 'invite';

export interface ContentAuthorSummary {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: string;
  readonly avatarMediaId: string | null;
}

export interface ContentPost {
  readonly author?: ContentAuthorSummary | null;
  readonly id: string;
  readonly authorId: string;
  readonly groupId: string | null;
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly status: string;
  readonly mediaIds: readonly string[];
  readonly hashtags: readonly string[];
  readonly mentions: readonly string[];
  readonly commentCount: number;
  readonly reactionCount: number;
  readonly shareCount: number;
  readonly viewerReaction: string | null;
  readonly viewerSaved: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentFeedPage {
  readonly items: readonly ContentPost[];
  readonly limit: number;
  readonly nextCursor: string | null;
}

export interface ContentUgcPolicy {
  readonly enabled: boolean;
  readonly accepted: boolean;
  readonly policyVersion: string | null;
  readonly termsUrl: string | null;
  readonly communityStandardsUrl: string | null;
  readonly supportContact: string | null;
  readonly acceptedAt: string | null;
  readonly message: string | null;
}

export interface ContentComment {
  readonly author?: ContentAuthorSummary | null;
  readonly id: string;
  readonly postId: string;
  readonly authorId: string;
  readonly body: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentStory {
  readonly author?: ContentAuthorSummary | null;
  readonly id: string;
  readonly authorId: string;
  readonly body: string;
  readonly visibility: StoryVisibility;
  readonly mediaIds: readonly string[];
  readonly expiresAt: string;
  readonly active: boolean;
  readonly viewCount: number;
  readonly replyCount: number;
  readonly reactionCount: number;
  readonly viewerReaction: string | null;
  readonly viewerViewed: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentGroup {
  readonly id: string;
  readonly ownerId: string;
  readonly name: string;
  readonly description: string;
  readonly visibility: GroupVisibility;
  readonly joinPolicy: GroupJoinPolicy;
  readonly status: string;
  readonly memberCount: number;
  readonly viewerRole: string | null;
  readonly viewerStatus: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentDraft {
  readonly id: string;
  readonly kind: 'post' | 'story';
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly groupId: string | null;
  readonly mediaIds: readonly string[];
  readonly clientKey: string | null;
  readonly status: string;
  readonly publishedEntityId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentPage<T> {
  readonly items: readonly T[];
  readonly limit: number;
}

export interface ContentGroupMember {
  readonly profile?: ContentAuthorSummary | null;
  readonly userId: string;
  readonly role: 'owner' | 'moderator' | 'member';
  readonly status: 'active' | 'banned';
  readonly joinedAt: string;
}

export interface ContentJoinRequest {
  readonly profile?: ContentAuthorSummary | null;
  readonly id: string;
  readonly userId: string;
  readonly status: string;
  readonly createdAt: string;
}

export interface ContentInvitation {
  readonly inviter?: ContentAuthorSummary | null;
  readonly id: string;
  readonly groupId: string;
  readonly groupName?: string;
  readonly inviterId?: string;
  readonly inviteeId?: string;
  readonly status: string;
  readonly createdAt?: string;
}

export interface ContentHashtag {
  readonly hashtag: string;
  readonly postCount: number;
}

export interface ContentModerationCase {
  readonly reportId: string;
  readonly targetKind: 'post' | 'comment' | 'story' | 'group' | 'profile';
  readonly targetId: string;
  readonly reason: string;
  readonly status: 'reviewed' | 'dismissed';
  readonly reviewReason: string | null;
  readonly reviewedAt: string | null;
  readonly createdAt: string;
}

export interface ContentAppeal {
  readonly id: string;
  readonly reportId: string;
  readonly statement: string;
  readonly status: 'submitted' | 'under_review' | 'upheld' | 'overturned' | 'dismissed';
  readonly resolution: string | null;
  readonly resolvedAt: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ContentFeedOptions extends IdentityApiOptions {
  readonly limit?: number;
  readonly cursor?: string;
  readonly following?: boolean;
  readonly hashtag?: string;
}

export interface ContentPostInput {
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly groupId?: string | null;
  readonly mediaIds?: readonly string[];
}

export interface ContentStoryInput {
  readonly body: string;
  readonly visibility: StoryVisibility;
  readonly mediaIds?: readonly string[];
}

export interface ContentGroupInput {
  readonly name: string;
  readonly description: string;
  readonly visibility: GroupVisibility;
  readonly joinPolicy: GroupJoinPolicy;
}

export interface ContentDraftInput {
  readonly kind: 'post' | 'story';
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly groupId?: string | null;
  readonly mediaIds?: readonly string[];
  readonly clientKey?: string | null;
}

export interface ContentReportInput {
  readonly targetKind: 'post' | 'comment' | 'story' | 'group' | 'profile';
  readonly targetId: string;
  readonly reason: 'spam' | 'harassment' | 'hate' | 'sexual' | 'violence' | 'misinformation' | 'other';
  readonly details?: string;
}

const DEFAULT_TIMEOUT_MS = 8000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isBaseVisibility(value: unknown): value is 'public' | 'followers' | 'private' {
  return value === 'public' || value === 'followers' || value === 'private';
}

function isVisibility(value: unknown): value is ContentVisibility {
  return isBaseVisibility(value) || value === 'group';
}

function isStoryVisibility(value: unknown): value is StoryVisibility {
  return isBaseVisibility(value);
}

function isContentAuthorSummary(value: unknown): value is ContentAuthorSummary {
  const author = asRecord(value);
  return author !== null &&
    typeof author.userId === 'string' &&
    typeof author.username === 'string' &&
    typeof author.displayName === 'string' &&
    typeof author.accountType === 'string' &&
    (author.avatarMediaId === null || typeof author.avatarMediaId === 'string');
}

function isContentPost(value: unknown): value is ContentPost {
  const post = asRecord(value);
  return (
    post !== null &&
    typeof post.id === 'string' &&
    typeof post.authorId === 'string' &&
    (post.groupId === null || typeof post.groupId === 'string') &&
    typeof post.body === 'string' &&
    isVisibility(post.visibility) &&
    typeof post.status === 'string' &&
    isStringArray(post.mediaIds) &&
    isStringArray(post.hashtags) &&
    isStringArray(post.mentions) &&
    typeof post.commentCount === 'number' &&
    typeof post.reactionCount === 'number' &&
    typeof post.shareCount === 'number' &&
    (post.viewerReaction === null || typeof post.viewerReaction === 'string') &&
    typeof post.viewerSaved === 'boolean' &&
    typeof post.createdAt === 'string' &&
    typeof post.updatedAt === 'string' &&
    (post.author === undefined || post.author === null || isContentAuthorSummary(post.author))
  );
}

function isContentComment(value: unknown): value is ContentComment {
  const comment = asRecord(value);
  return (
    comment !== null &&
    typeof comment.id === 'string' &&
    typeof comment.postId === 'string' &&
    typeof comment.authorId === 'string' &&
    typeof comment.body === 'string' &&
    typeof comment.createdAt === 'string' &&
    typeof comment.updatedAt === 'string' &&
    (comment.author === undefined || comment.author === null || isContentAuthorSummary(comment.author))
  );
}

function isContentStory(value: unknown): value is ContentStory {
  const story = asRecord(value);
  return (
    story !== null &&
    typeof story.id === 'string' &&
    typeof story.authorId === 'string' &&
    typeof story.body === 'string' &&
    isStoryVisibility(story.visibility) &&
    isStringArray(story.mediaIds) &&
    typeof story.expiresAt === 'string' &&
    typeof story.active === 'boolean' &&
    typeof story.viewCount === 'number' &&
    typeof story.replyCount === 'number' &&
    typeof story.reactionCount === 'number' &&
    (story.viewerReaction === null || typeof story.viewerReaction === 'string') &&
    typeof story.viewerViewed === 'boolean' &&
    typeof story.createdAt === 'string' &&
    typeof story.updatedAt === 'string' &&
    (story.author === undefined || story.author === null || isContentAuthorSummary(story.author))
  );
}

function isContentGroup(value: unknown): value is ContentGroup {
  const group = asRecord(value);
  return (
    group !== null &&
    typeof group.id === 'string' &&
    typeof group.ownerId === 'string' &&
    typeof group.name === 'string' &&
    typeof group.description === 'string' &&
    (group.visibility === 'public' || group.visibility === 'private') &&
    (group.joinPolicy === 'open' || group.joinPolicy === 'request' || group.joinPolicy === 'invite') &&
    typeof group.status === 'string' &&
    typeof group.memberCount === 'number' &&
    (group.viewerRole === null || typeof group.viewerRole === 'string') &&
    (group.viewerStatus === null || typeof group.viewerStatus === 'string') &&
    typeof group.createdAt === 'string' &&
    typeof group.updatedAt === 'string'
  );
}

function isContentDraft(value: unknown): value is ContentDraft {
  const draft = asRecord(value);
  return (
    draft !== null &&
    typeof draft.id === 'string' &&
    (draft.kind === 'post' || draft.kind === 'story') &&
    typeof draft.body === 'string' &&
    isVisibility(draft.visibility) &&
    (draft.groupId === null || typeof draft.groupId === 'string') &&
    isStringArray(draft.mediaIds) &&
    (draft.clientKey === null || typeof draft.clientKey === 'string') &&
    typeof draft.status === 'string' &&
    (draft.publishedEntityId === null || typeof draft.publishedEntityId === 'string') &&
    typeof draft.createdAt === 'string' &&
    typeof draft.updatedAt === 'string'
  );
}

function contentErrorMessage(code: string | null, status: number, subject: string): string {
  if (code === 'UNAUTHENTICATED' || status === 401) return 'Your saved session has expired. Please sign in again.';
  if (code === 'FORBIDDEN' || status === 403) return `You do not have permission to ${subject}.`;
  if (code === 'NOT_FOUND' || status === 404) return `FYNX could not find that item to ${subject}.`;
  if (code === 'CONFLICT' || status === 409) return `That action conflicts with the current state. Please refresh and try again.`;
  if (code === 'VALIDATION_FAILED' || status === 400) return 'Please check the details and try again.';
  if (status === 0) return 'FYNX could not reach the service. Check your connection and try again.';
  return `FYNX could not ${subject} right now.`;
}

function assertToken(token: string): void {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
}

async function contentRequest<T>(
  token: string,
  path: string,
  options: IdentityApiOptions & { readonly method?: string; readonly body?: unknown; readonly timeoutMs?: number },
  validate: (value: unknown) => value is T,
  subject: string,
  contractMessage: string,
): Promise<T> {
  assertToken(token);
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const method = options.method ?? 'GET';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  let responseBody: unknown = null;
  try {
    response = await fetchImpl(`${baseUrl}${path}`, {
      method,
      headers: {
        accept: 'application/json',
        authorization: `Bearer ${token}`,
        ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      cache: 'no-store',
      signal: controller.signal,
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    });
    const responseText = await response.text();
    try {
      responseBody = responseText === '' ? null : (JSON.parse(responseText) as unknown);
    } catch {
      throw new IdentityApiError('INVALID_RESPONSE', response.status, contractMessage);
    }
  } catch (error) {
    if (error instanceof IdentityApiError) throw error;
    if (controller.signal.aborted) throw new IdentityApiError('TIMEOUT', 0, contentErrorMessage(null, 0, subject));
    throw new IdentityApiError('NETWORK_ERROR', 0, contentErrorMessage(null, 0, subject));
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const error = readErrorEnvelope(responseBody);
    throw new IdentityApiError(error.code ?? 'HTTP_ERROR', response.status, contentErrorMessage(error.code, response.status, subject));
  }
  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new IdentityApiError('API_CONTRACT', response.status, contractMessage);
  }
  if (!validate(unwrapped.envelope.data)) {
    throw new IdentityApiError('API_CONTRACT', response.status, contractMessage);
  }
  return unwrapped.envelope.data;
}

function isContentUgcPolicy(value: unknown): value is ContentUgcPolicy {
  const policy = asRecord(value);
  const nullableString = (item: unknown): item is string | null => item === null || typeof item === 'string';
  return policy !== null &&
    typeof policy.enabled === 'boolean' &&
    typeof policy.accepted === 'boolean' &&
    nullableString(policy.policyVersion) &&
    nullableString(policy.termsUrl) &&
    nullableString(policy.communityStandardsUrl) &&
    nullableString(policy.supportContact) &&
    nullableString(policy.acceptedAt) &&
    nullableString(policy.message);
}

function isUgcPolicyAcceptance(value: unknown): value is { accepted: true; policyVersion: string; termsAcceptedAt: string; communityStandardsAcceptedAt: string } {
  const acceptance = asRecord(value);
  return acceptance !== null && acceptance.accepted === true && typeof acceptance.policyVersion === 'string' &&
    typeof acceptance.termsAcceptedAt === 'string' && typeof acceptance.communityStandardsAcceptedAt === 'string';
}

export function getContentUgcPolicy(token: string, options: IdentityApiOptions = {}): Promise<ContentUgcPolicy> {
  return contentRequest(token, '/content/policy', options, isContentUgcPolicy, 'load publishing requirements', 'The policy service returned incomplete publishing requirements.');
}

export function acceptContentUgcPolicy(token: string, policyVersion: string, options: IdentityApiOptions = {}): Promise<{ accepted: true; policyVersion: string; termsAcceptedAt: string; communityStandardsAcceptedAt: string }> {
  return contentRequest(token, '/content/policy/accept', {
    ...options,
    method: 'POST',
    body: { policyVersion, termsAccepted: true, communityStandardsAccepted: true },
  }, isUgcPolicyAcceptance, 'accept the publishing policies', 'The policy service returned an incomplete acceptance record.');
}

function isPageOf<T>(validateItem: (value: unknown) => value is T, value: unknown): value is ContentPage<T> {
  const page = asRecord(value);
  return page !== null && Array.isArray(page.items) && page.items.every(validateItem) && typeof page.limit === 'number';
}

function isContentFeedPage(value: unknown): value is ContentFeedPage {
  const page = asRecord(value);
  return isPageOf(isContentPost, value)
    && page !== null
    && (page.nextCursor === null || typeof page.nextCursor === 'string');
}

function isContentModerationCase(value: unknown): value is ContentModerationCase {
  const item = asRecord(value);
  return item !== null
    && typeof item.reportId === 'string'
    && (item.targetKind === 'post' || item.targetKind === 'comment' || item.targetKind === 'story' || item.targetKind === 'group' || item.targetKind === 'profile')
    && typeof item.targetId === 'string'
    && typeof item.reason === 'string'
    && (item.status === 'reviewed' || item.status === 'dismissed')
    && (item.reviewReason === null || typeof item.reviewReason === 'string')
    && (item.reviewedAt === null || typeof item.reviewedAt === 'string')
    && typeof item.createdAt === 'string';
}

function isContentAppeal(value: unknown): value is ContentAppeal {
  const item = asRecord(value);
  return item !== null
    && typeof item.id === 'string'
    && typeof item.reportId === 'string'
    && typeof item.statement === 'string'
    && ['submitted', 'under_review', 'upheld', 'overturned', 'dismissed'].includes(String(item.status))
    && (item.resolution === null || typeof item.resolution === 'string')
    && (item.resolvedAt === null || typeof item.resolvedAt === 'string')
    && typeof item.createdAt === 'string'
    && typeof item.updatedAt === 'string';
}

function isAck(value: unknown): value is Record<string, unknown> {
  return asRecord(value) !== null;
}

export async function listContentFeed(token: string, options: ContentFeedOptions = {}): Promise<ContentFeedPage> {
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  if (options.cursor !== undefined && options.cursor.length > 0) params.set('cursor', options.cursor);
  if (options.following === true) params.set('following', 'true');
  if (options.hashtag !== undefined && options.hashtag.trim() !== '') params.set('hashtag', options.hashtag.trim());
  return contentRequest(
    token,
    `/content/feed?${params.toString()}`,
    options,
    isContentFeedPage,
    'load the feed',
    'The feed service returned incomplete post information.',
  );
}

export function listMyModerationCases(
  token: string,
  options: IdentityApiOptions & { readonly limit?: number } = {},
): Promise<ContentPage<ContentModerationCase>> {
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  return contentRequest(
    token,
    `/content/reports/mine?${params.toString()}`,
    options,
    (value): value is ContentPage<ContentModerationCase> => isPageOf(isContentModerationCase, value),
    'load moderation decisions',
    'The moderation service returned incomplete case information.',
  );
}

export function listMyContentAppeals(
  token: string,
  options: IdentityApiOptions & { readonly limit?: number } = {},
): Promise<ContentPage<ContentAppeal>> {
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  return contentRequest(
    token,
    `/content/appeals/mine?${params.toString()}`,
    options,
    (value): value is ContentPage<ContentAppeal> => isPageOf(isContentAppeal, value),
    'load your appeals',
    'The appeals service returned incomplete appeal information.',
  );
}

export function submitContentAppeal(
  token: string,
  reportId: string,
  statement: string,
  options: IdentityApiOptions = {},
): Promise<ContentAppeal> {
  if (!UUID_PATTERN.test(reportId)) throw new IdentityApiError('VALIDATION_FAILED', 0, 'The moderation case reference is invalid.');
  return contentRequest(
    token,
    `/content/reports/${reportId}/appeals`,
    { ...options, method: 'POST', body: { statement } },
    isContentAppeal,
    'submit this appeal',
    'The appeals service returned incomplete appeal information.',
  );
}

export function getContentPost(token: string, postId: string, options: IdentityApiOptions = {}): Promise<ContentPost> {
  if (!UUID_PATTERN.test(postId)) throw new IdentityApiError('VALIDATION_FAILED', 0, 'The post reference is invalid.');
  return contentRequest(token, `/content/posts/${postId}`, options, isContentPost, 'load this post', 'The post service returned incomplete post information.');
}

export function createContentPost(token: string, input: ContentPostInput, options: IdentityApiOptions = {}): Promise<ContentPost> {
  const body = {
    body: input.body,
    visibility: input.visibility,
    groupId: input.groupId ?? null,
    mediaIds: input.mediaIds ?? [],
  };
  return contentRequest(token, '/content/posts', { ...options, method: 'POST', body }, isContentPost, 'publish this post', 'The post service returned incomplete post information.');
}

export function deleteContentPost(token: string, postId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}`, { ...options, method: 'DELETE' }, isAck, 'delete this post', 'The post service returned an unreadable response.');
}

export function listPostComments(token: string, postId: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentComment>> {
  const limit = options.limit ?? 30;
  return contentRequest(
    token,
    `/content/posts/${postId}/comments?limit=${limit}`,
    options,
    (value): value is ContentPage<ContentComment> => isPageOf(isContentComment, value),
    'load comments',
    'The comment service returned incomplete comment information.',
  );
}

export function addPostComment(token: string, postId: string, body: string, options: IdentityApiOptions = {}): Promise<ContentComment> {
  return contentRequest(token, `/content/posts/${postId}/comments`, { ...options, method: 'POST', body: { body } }, isContentComment, 'add a comment', 'The comment service returned incomplete comment information.');
}

export function deleteContentComment(token: string, commentId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/comments/${commentId}`, { ...options, method: 'DELETE' }, isAck, 'remove this comment', 'The comment service returned an unreadable response.');
}

export function setPostReaction(token: string, postId: string, kind: ReactionKind, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}/reaction`, { ...options, method: 'PUT', body: { kind } }, isAck, 'react to this post', 'The reaction service returned an unreadable response.');
}

export function removePostReaction(token: string, postId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}/reaction`, { ...options, method: 'DELETE' }, isAck, 'remove your reaction', 'The reaction service returned an unreadable response.');
}

export function saveContentPost(token: string, postId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}/save`, { ...options, method: 'PUT' }, isAck, 'save this post', 'The save service returned an unreadable response.');
}

export function unsaveContentPost(token: string, postId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}/save`, { ...options, method: 'DELETE' }, isAck, 'remove this saved post', 'The save service returned an unreadable response.');
}

export function shareContentPost(token: string, postId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/posts/${postId}/share`, { ...options, method: 'POST' }, isAck, 'share this post', 'The share service returned an unreadable response.');
}

export function listSavedPosts(token: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentPost>> {
  return contentRequest(
    token,
    `/content/saved?limit=${options.limit ?? 20}`,
    options,
    (value): value is ContentPage<ContentPost> => isPageOf(isContentPost, value),
    'load saved posts',
    'The saved posts service returned incomplete post information.',
  );
}

export function listContentStories(token: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentStory>> {
  return contentRequest(
    token,
    `/content/stories?limit=${options.limit ?? 30}`,
    options,
    (value): value is ContentPage<ContentStory> => isPageOf(isContentStory, value),
    'load stories',
    'The story service returned incomplete story information.',
  );
}

export function getContentStory(token: string, storyId: string, options: IdentityApiOptions = {}): Promise<ContentStory> {
  if (!UUID_PATTERN.test(storyId)) throw new IdentityApiError('VALIDATION_FAILED', 0, 'The Story reference is invalid.');
  return contentRequest(
    token,
    `/content/stories/${storyId}`,
    options,
    isContentStory,
    'open this story',
    'The story service returned incomplete story information.',
  );
}

export function createContentStory(token: string, input: ContentStoryInput, options: IdentityApiOptions = {}): Promise<ContentStory> {
  return contentRequest(
    token,
    '/content/stories',
    { ...options, method: 'POST', body: { body: input.body, visibility: input.visibility, mediaIds: input.mediaIds ?? [] } },
    isContentStory,
    'publish this story',
    'The story service returned incomplete story information.',
  );
}

export function viewContentStory(token: string, storyId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/stories/${storyId}/view`, { ...options, method: 'POST' }, isAck, 'open this story', 'The story service returned an unreadable response.');
}

export function replyToStory(token: string, storyId: string, body: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/stories/${storyId}/replies`, { ...options, method: 'POST', body: { body } }, isAck, 'reply to this story', 'The story service returned an unreadable response.');
}

export function reactToStory(token: string, storyId: string, kind: ReactionKind, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/stories/${storyId}/reaction`, { ...options, method: 'PUT', body: { kind } }, isAck, 'react to this story', 'The story service returned an unreadable response.');
}

export function deleteContentStory(token: string, storyId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/stories/${storyId}`, { ...options, method: 'DELETE' }, isAck, 'delete this story', 'The story service returned an unreadable response.');
}

export function discoverContentGroups(token: string, options: IdentityApiOptions & { readonly search?: string; readonly limit?: number } = {}): Promise<ContentPage<ContentGroup>> {
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  if (options.search !== undefined && options.search.trim() !== '') params.set('search', options.search.trim());
  return contentRequest(
    token,
    `/content/groups/discover?${params.toString()}`,
    options,
    (value): value is ContentPage<ContentGroup> => isPageOf(isContentGroup, value),
    'load communities',
    'The community service returned incomplete community information.',
  );
}

export function listMyContentGroups(token: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentGroup>> {
  return contentRequest(
    token,
    `/content/groups/mine?limit=${options.limit ?? 20}`,
    options,
    (value): value is ContentPage<ContentGroup> => isPageOf(isContentGroup, value),
    'load your communities',
    'The community service returned incomplete community information.',
  );
}

function isGroupMember(value: unknown): value is ContentGroupMember {
  const member = asRecord(value);
  return (
    member !== null &&
    typeof member.userId === 'string' &&
    (member.role === 'owner' || member.role === 'moderator' || member.role === 'member') &&
    (member.status === 'active' || member.status === 'banned') &&
    typeof member.joinedAt === 'string' &&
    (member.profile === undefined || member.profile === null || isContentAuthorSummary(member.profile))
  );
}

function isJoinRequest(value: unknown): value is ContentJoinRequest {
  const request = asRecord(value);
  return (
    request !== null &&
    typeof request.id === 'string' &&
    typeof request.userId === 'string' &&
    typeof request.status === 'string' &&
    typeof request.createdAt === 'string' &&
    (request.profile === undefined || request.profile === null || isContentAuthorSummary(request.profile))
  );
}

function isInvitation(value: unknown): value is ContentInvitation {
  const invitation = asRecord(value);
  return (
    invitation !== null &&
    typeof invitation.id === 'string' &&
    typeof invitation.groupId === 'string' &&
    typeof invitation.status === 'string' &&
    (invitation.inviter === undefined || invitation.inviter === null || isContentAuthorSummary(invitation.inviter))
  );
}

function isHashtag(value: unknown): value is ContentHashtag {
  const hashtag = asRecord(value);
  return (
    hashtag !== null &&
    typeof hashtag.hashtag === 'string' &&
    typeof hashtag.postCount === 'number'
  );
}

export function createContentGroup(token: string, input: ContentGroupInput, options: IdentityApiOptions = {}): Promise<ContentGroup> {
  return contentRequest(
    token,
    '/content/groups',
    {
      ...options,
      method: 'POST',
      body: { name: input.name, description: input.description, visibility: input.visibility, joinPolicy: input.joinPolicy },
    },
    isContentGroup,
    'create this community',
    'The community service returned incomplete community information.',
  );
}

export function joinContentGroup(token: string, groupId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/join`, { ...options, method: 'POST' }, isAck, 'join this community', 'The community service returned an unreadable response.');
}

export function leaveContentGroup(token: string, groupId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/leave`, { ...options, method: 'POST' }, isAck, 'leave this community', 'The community service returned an unreadable response.');
}

export function listContentGroupMembers(token: string, groupId: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentGroupMember>> {
  return contentRequest(
    token,
    `/content/groups/${groupId}/members?limit=${options.limit ?? 50}`,
    options,
    (value): value is ContentPage<ContentGroupMember> => isPageOf(isGroupMember, value),
    'load community members',
    'The community service returned incomplete member information.',
  );
}

export function listContentGroupJoinRequests(token: string, groupId: string, options: IdentityApiOptions = {}): Promise<ContentPage<ContentJoinRequest>> {
  return contentRequest(
    token,
    `/content/groups/${groupId}/join-requests`,
    options,
    (value): value is ContentPage<ContentJoinRequest> => {
      const page = asRecord(value);
      return page !== null && Array.isArray(page.items) && page.items.every(isJoinRequest);
    },
    'load join requests',
    'The community service returned incomplete join-request information.',
  );
}

export function reviewContentGroupJoinRequest(token: string, groupId: string, requestId: string, decision: 'approve' | 'reject', options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/join-requests/${requestId}/review`, { ...options, method: 'POST', body: { decision } }, isAck, 'review this join request', 'The community service returned an unreadable response.');
}

export function inviteToContentGroup(token: string, groupId: string, userId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/invitations`, { ...options, method: 'POST', body: { userId } }, isAck, 'invite this account', 'The community service returned an unreadable response.');
}

export function listMyContentInvitations(token: string, options: IdentityApiOptions = {}): Promise<ContentPage<ContentInvitation>> {
  return contentRequest(
    token,
    '/content/invitations',
    options,
    (value): value is ContentPage<ContentInvitation> => {
      const page = asRecord(value);
      return page !== null && Array.isArray(page.items) && page.items.every(isInvitation);
    },
    'load invitations',
    'The community service returned incomplete invitation information.',
  );
}

export function respondToContentInvitation(token: string, invitationId: string, decision: 'accept' | 'decline', options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/invitations/${invitationId}/respond`, { ...options, method: 'POST', body: { decision } }, isAck, 'respond to this invitation', 'The community service returned an unreadable response.');
}

export function setContentGroupMemberStatus(token: string, groupId: string, userId: string, status: 'active' | 'banned', options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/members/${userId}/status`, { ...options, method: 'PATCH', body: { status } }, isAck, 'update this member', 'The community service returned an unreadable response.');
}

export function setContentGroupMemberRole(token: string, groupId: string, userId: string, role: 'moderator' | 'member', options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/groups/${groupId}/members/${userId}/role`, { ...options, method: 'PATCH', body: { role } }, isAck, 'update this member role', 'The community service returned an unreadable response.');
}

export function listTrendingHashtags(token: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentHashtag>> {
  return contentRequest(
    token,
    `/content/hashtags/trending?limit=${options.limit ?? 10}`,
    options,
    (value): value is ContentPage<ContentHashtag> => isPageOf(isHashtag, value),
    'load hashtags',
    'The hashtag service returned incomplete hashtag information.',
  );
}

export function listContentDrafts(token: string, options: IdentityApiOptions & { readonly limit?: number } = {}): Promise<ContentPage<ContentDraft>> {
  return contentRequest(
    token,
    `/content/drafts?limit=${options.limit ?? 20}`,
    options,
    (value): value is ContentPage<ContentDraft> => isPageOf(isContentDraft, value),
    'load drafts',
    'The draft service returned incomplete draft information.',
  );
}

export function saveContentDraft(token: string, input: ContentDraftInput, options: IdentityApiOptions = {}): Promise<ContentDraft> {
  return contentRequest(
    token,
    '/content/drafts',
    {
      ...options,
      method: 'POST',
      body: {
        kind: input.kind,
        body: input.body,
        visibility: input.visibility,
        groupId: input.groupId ?? null,
        mediaIds: input.mediaIds ?? [],
        clientKey: input.clientKey ?? null,
      },
    },
    isContentDraft,
    'save this draft',
    'The draft service returned incomplete draft information.',
  );
}

export function updateContentDraft(token: string, draftId: string, input: ContentDraftInput, options: IdentityApiOptions = {}): Promise<ContentDraft> {
  return contentRequest(
    token,
    `/content/drafts/${draftId}`,
    {
      ...options,
      method: 'PATCH',
      body: {
        kind: input.kind,
        body: input.body,
        visibility: input.visibility,
        groupId: input.groupId ?? null,
        mediaIds: input.mediaIds ?? [],
        clientKey: input.clientKey ?? null,
      },
    },
    isContentDraft,
    'update this draft',
    'The draft service returned incomplete draft information.',
  );
}

export function discardContentDraft(token: string, draftId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/drafts/${draftId}`, { ...options, method: 'DELETE' }, isAck, 'discard this draft', 'The draft service returned an unreadable response.');
}

export function publishContentDraft(token: string, draftId: string, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  return contentRequest(token, `/content/drafts/${draftId}/publish`, { ...options, method: 'POST' }, isAck, 'publish this draft', 'The draft service returned an unreadable response.');
}

export function reportContent(token: string, input: ContentReportInput, options: IdentityApiOptions = {}): Promise<Record<string, unknown>> {
  const body = {
    targetKind: input.targetKind,
    targetId: input.targetId,
    reason: input.reason,
    ...(input.details ? { details: input.details } : {}),
  };
  return contentRequest(token, '/content/reports', { ...options, method: 'POST', body }, isAck, 'submit this report', 'The reporting service returned an unreadable response.');
}

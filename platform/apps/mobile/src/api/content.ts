import { IdentityApiError, type IdentityApiOptions } from './identity';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export interface ContentPost {
  readonly id: string;
  readonly authorId: string;
  readonly groupId: string | null;
  readonly body: string;
  readonly visibility: 'public' | 'followers' | 'private';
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
}

export interface ContentFeedOptions extends IdentityApiOptions {
  readonly limit?: number;
  readonly following?: boolean;
  readonly hashtag?: string;
}

const DEFAULT_TIMEOUT_MS = 8000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isContentPost(value: unknown): value is ContentPost {
  const post = asRecord(value);
  return (
    post !== null &&
    typeof post.id === 'string' &&
    typeof post.authorId === 'string' &&
    (post.groupId === null || typeof post.groupId === 'string') &&
    typeof post.body === 'string' &&
    (post.visibility === 'public' || post.visibility === 'followers' || post.visibility === 'private') &&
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
    typeof post.updatedAt === 'string'
  );
}

function contentErrorMessage(code: string | null, status: number): string {
  if (code === 'UNAUTHENTICATED' || status === 401) return 'Your saved session has expired. Please sign in again.';
  if (status === 0) return 'FYNX could not reach the feed. Check your connection and try again.';
  return 'FYNX could not load the feed right now.';
}

export async function listContentFeed(token: string, options: ContentFeedOptions = {}): Promise<ContentFeedPage> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  if (options.following === true) params.set('following', 'true');
  if (options.hashtag !== undefined && options.hashtag.trim() !== '') params.set('hashtag', options.hashtag.trim());
  let response: Response;
  let responseBody: unknown = null;
  try {
    response = await fetchImpl(`${baseUrl}/content/feed?${params.toString()}`, {
      method: 'GET',
      headers: { accept: 'application/json', authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: controller.signal,
    });
    const responseText = await response.text();
    try {
      responseBody = responseText === '' ? null : (JSON.parse(responseText) as unknown);
    } catch {
      throw new IdentityApiError('INVALID_RESPONSE', response.status, 'The feed service returned an unreadable response.');
    }
  } catch (error) {
    if (error instanceof IdentityApiError) throw error;
    if (controller.signal.aborted) throw new IdentityApiError('TIMEOUT', 0, contentErrorMessage(null, 0));
    throw new IdentityApiError('NETWORK_ERROR', 0, contentErrorMessage(null, 0));
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const error = readErrorEnvelope(responseBody);
    throw new IdentityApiError(error.code ?? 'HTTP_ERROR', response.status, contentErrorMessage(error.code, response.status));
  }
  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new IdentityApiError('API_CONTRACT', response.status, 'The feed service returned a response that this version of FYNX cannot read.');
  }
  const page = asRecord(unwrapped.envelope.data);
  if (page === null || !Array.isArray(page.items) || !page.items.every(isContentPost) || typeof page.limit !== 'number') {
    throw new IdentityApiError('API_CONTRACT', response.status, 'The feed service returned incomplete post information.');
  }
  return { items: page.items, limit: page.limit };
}

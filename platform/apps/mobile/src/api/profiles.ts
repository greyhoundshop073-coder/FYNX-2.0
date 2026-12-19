import { invalidateIdentitySession } from '../security/identity-session';
import {
  IdentityApiError,
  type IdentityApiOptions,
} from './identity';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export type ProfileAccountType = 'personal' | 'business';
export type ProfileVisibility = 'public' | 'private';
export type MessagePolicy = 'everyone' | 'people_you_follow' | 'no_one';

export interface ProfileLink {
  readonly label: string;
  readonly url: string;
}

export interface ProfileView {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: ProfileAccountType;
  readonly bio: string;
  readonly avatarMediaId: string | null;
  readonly businessCategory: string | null;
  readonly businessEmail: string | null;
  readonly businessPhone: string | null;
  readonly location: string;
  readonly website: string | null;
  readonly links: readonly ProfileLink[];
  readonly visibility: ProfileVisibility;
  readonly discoverable: boolean;
  readonly messagePolicy: MessagePolicy;
  readonly followerCount: number;
  readonly followingCount: number;
  readonly relationship: {
    readonly following: 'active' | 'pending' | null;
    readonly followsViewer: boolean;
    readonly blockedByViewer: boolean;
  };
  readonly restricted: boolean;
  readonly updatedAt: string;
}

export interface ProfileUpdate {
  readonly username?: string;
  readonly displayName?: string;
  readonly accountType?: ProfileAccountType;
  readonly bio?: string;
  readonly location?: string;
  readonly website?: string | null;
  readonly businessCategory?: string | null;
  readonly businessEmail?: string | null;
  readonly businessPhone?: string | null;
  readonly visibility?: ProfileVisibility;
  readonly discoverable?: boolean;
  readonly messagePolicy?: MessagePolicy;
  readonly links?: readonly ProfileLink[];
}

const DEFAULT_TIMEOUT_MS = 8000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function profileErrorMessage(code: string | null, status: number): string {
  switch (code) {
    case 'UNAUTHENTICATED':
      return 'Your saved session has expired. Please sign in again.';
    case 'VALIDATION_FAILED':
      return 'Check your profile details and try again.';
    case 'CONFLICT':
      return 'That username is already taken. Choose another one.';
    case 'FORBIDDEN':
      return 'This profile action is not allowed.';
    case 'NOT_FOUND':
      return 'That profile is unavailable.';
    case 'RATE_LIMITED':
      return 'Too many profile changes. Please wait and try again.';
    case 'SERVICE_UNAVAILABLE':
      return 'The profile service is temporarily unavailable. Please try again.';
    default:
      return status === 0
        ? 'FYNX could not reach the profile service. Check your connection and try again.'
        : `FYNX could not complete the profile request (HTTP ${status}). Please try again.`;
  }
}

function isProfileLink(value: unknown): value is ProfileLink {
  const link = asRecord(value);
  return link !== null && typeof link.label === 'string' && typeof link.url === 'string';
}

function isProfileView(value: unknown): value is ProfileView {
  const profile = asRecord(value);
  const relationship = asRecord(profile?.relationship);
  return (
    profile !== null &&
    typeof profile.userId === 'string' &&
    typeof profile.username === 'string' &&
    typeof profile.displayName === 'string' &&
    (profile.accountType === 'personal' || profile.accountType === 'business') &&
    typeof profile.bio === 'string' &&
    (profile.avatarMediaId === null || typeof profile.avatarMediaId === 'string') &&
    (profile.businessCategory === null || typeof profile.businessCategory === 'string') &&
    (profile.businessEmail === null || typeof profile.businessEmail === 'string') &&
    (profile.businessPhone === null || typeof profile.businessPhone === 'string') &&
    typeof profile.location === 'string' &&
    (profile.website === null || typeof profile.website === 'string') &&
    Array.isArray(profile.links) &&
    profile.links.every(isProfileLink) &&
    (profile.visibility === 'public' || profile.visibility === 'private') &&
    typeof profile.discoverable === 'boolean' &&
    (profile.messagePolicy === 'everyone' || profile.messagePolicy === 'people_you_follow' || profile.messagePolicy === 'no_one') &&
    typeof profile.followerCount === 'number' &&
    typeof profile.followingCount === 'number' &&
    relationship !== null &&
    (relationship.following === null || relationship.following === 'active' || relationship.following === 'pending') &&
    typeof relationship.followsViewer === 'boolean' &&
    typeof relationship.blockedByViewer === 'boolean' &&
    typeof profile.restricted === 'boolean' &&
    typeof profile.updatedAt === 'string' &&
    Number.isFinite(Date.parse(profile.updatedAt))
  );
}

async function requestProfile<T>(
  options: IdentityApiOptions,
  path: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  token: string,
  body?: ProfileUpdate | Record<string, unknown>,
  validate?: (value: unknown) => value is T,
): Promise<T> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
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
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: 'no-store',
      signal: controller.signal,
    });
    const responseText = await response.text();
    try {
      responseBody = responseText === '' ? null : JSON.parse(responseText) as unknown;
    } catch {
      throw new IdentityApiError('INVALID_RESPONSE', response.status, 'The profile service returned an unreadable response.');
    }
  } catch (error) {
    if (error instanceof IdentityApiError) throw error;
    if (controller.signal.aborted) {
      throw new IdentityApiError('TIMEOUT', 0, profileErrorMessage(null, 0));
    }
    throw new IdentityApiError('NETWORK_ERROR', 0, profileErrorMessage(null, 0));
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const error = readErrorEnvelope(responseBody);
    const sessionCleared = response.status === 401 ? await invalidateIdentitySession() : undefined;
    throw new IdentityApiError(
      error.code ?? 'HTTP_ERROR',
      response.status,
      profileErrorMessage(error.code, response.status),
      sessionCleared,
    );
  }
  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new IdentityApiError('API_CONTRACT', response.status, 'The profile service returned a response that this version of FYNX cannot read.');
  }
  const value: unknown = unwrapped.envelope.data;
  if (validate !== undefined && !validate(value)) {
    throw new IdentityApiError('API_CONTRACT', response.status, 'The profile service returned incomplete profile information.');
  }
  return value as T;
}

export async function getMyProfile(token: string, options: IdentityApiOptions = {}): Promise<ProfileView> {
  return requestProfile(options, '/profiles/me', 'GET', token, undefined, isProfileView);
}

export async function getDiscoverableProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<ProfileView> {
  const normalized = username.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 30) {
    throw new IdentityApiError('VALIDATION_FAILED', 0, 'Enter a valid FYNX username.');
  }
  return requestProfile(options, `/profiles/discover/${encodeURIComponent(normalized)}`, 'GET', token, undefined, isProfileView);
}

/** Direct profile links remain governed by visibility/follow/block rules, not the search-discoverability switch. */
export async function getPublicProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<ProfileView> {
  const normalized = username.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 30) {
    throw new IdentityApiError('VALIDATION_FAILED', 0, 'Enter a valid FYNX username.');
  }
  return requestProfile(options, `/profiles/${encodeURIComponent(normalized)}`, 'GET', token, undefined, isProfileView);
}

export async function updateMyProfile(
  token: string,
  update: ProfileUpdate,
  options: IdentityApiOptions = {},
): Promise<ProfileView> {
  return requestProfile(options, '/profiles/me', 'PATCH', token, update, isProfileView);
}

export async function followProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<ProfileView> {
  return requestProfile(
    options,
    `/profiles/${encodeURIComponent(username.trim().toLowerCase())}/follow`,
    'POST',
    token,
    {},
    isProfileView,
  );
}

export async function unfollowProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<ProfileView> {
  return requestProfile(
    options,
    `/profiles/${encodeURIComponent(username.trim().toLowerCase())}/follow`,
    'DELETE',
    token,
    undefined,
    isProfileView,
  );
}

export async function blockProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<void> {
  const normalized = username.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 30) {
    throw new IdentityApiError('VALIDATION_FAILED', 0, 'That profile is unavailable.');
  }
  await requestProfile(options, `/profiles/${encodeURIComponent(normalized)}/block`, 'POST', token, {});
}

export async function unblockProfile(token: string, username: string, options: IdentityApiOptions = {}): Promise<void> {
  const normalized = username.trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 30) {
    throw new IdentityApiError('VALIDATION_FAILED', 0, 'That profile is unavailable.');
  }
  await requestProfile(options, `/profiles/${encodeURIComponent(normalized)}/block`, 'DELETE', token, undefined);
}

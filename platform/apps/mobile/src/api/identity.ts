import { invalidateIdentitySession } from '../security/identity-session';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export type IdentityRole = 'member' | 'support' | 'admin';

export interface IdentityUser {
  readonly id: string;
  readonly email: string;
  readonly role: IdentityRole;
  readonly createdAt: string;
  readonly emailVerified?: boolean;
}

export interface IdentitySessionGrant {
  readonly accessToken: string;
  readonly tokenType: 'Bearer';
  readonly expiresAt: string;
  readonly user: IdentityUser;
}

export interface IdentitySessionRecord {
  readonly id: string;
  readonly deviceLabel: string | null;
  readonly createdAt: string;
  readonly lastSeenAt: string;
  readonly expiresAt: string;
  readonly current: boolean;
}

export interface IdentityApiOptions {
  readonly baseUrl?: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

export class IdentityApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string,
    readonly sessionCleared?: boolean,
  ) {
    super(message);
    this.name = 'IdentityApiError';
  }
}

const DEFAULT_TIMEOUT_MS = 8000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function isIdentityUser(value: unknown): value is IdentityUser {
  const user = asRecord(value);
  return (
    user !== null &&
    typeof user.id === 'string' &&
    user.id.length > 0 &&
    typeof user.email === 'string' &&
    user.email.length > 0 &&
    (user.role === 'member' || user.role === 'support' || user.role === 'admin') &&
    typeof user.createdAt === 'string' &&
    Number.isFinite(Date.parse(user.createdAt))
  );
}

function safeErrorMessage(code: string | null, status: number): string {
  switch (code) {
    case 'UNAUTHENTICATED':
      return 'The email address or password is incorrect, or the saved session has expired.';
    case 'CONFLICT':
      return 'An account with this email address already exists. Sign in instead.';
    case 'VALIDATION_FAILED':
      return 'Check your email address and password. Passwords must contain at least 12 characters.';
    case 'SERVICE_UNAVAILABLE':
      return 'The account service is temporarily unavailable. Please try again.';
    case 'FORBIDDEN':
      return 'This account is not allowed to perform that action.';
    default:
      return status === 0
        ? 'FYNX could not reach the account service. Check your connection and try again.'
        : `FYNX could not complete the request (HTTP ${status}). Please try again.`;
  }
}

async function requestIdentity<T>(
  options: IdentityApiOptions,
  path: string,
  method: 'GET' | 'POST' | 'DELETE',
  body?: Record<string, unknown>,
  token?: string,
  validate?: (value: unknown) => value is T,
): Promise<T> {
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
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: 'no-store',
      signal: controller.signal,
    });

    // Keep the request deadline active until the response body has been read.
    // Fetch may resolve its headers while a slow or stalled body is still pending.
    const responseText = await response.text();
    try {
      responseBody = responseText === '' ? null : JSON.parse(responseText) as unknown;
    } catch {
      throw new IdentityApiError('INVALID_RESPONSE', response.status, 'The account service returned an unreadable response.');
    }
  } catch (error) {
    if (error instanceof IdentityApiError) throw error;
    if (controller.signal.aborted) {
      throw new IdentityApiError('TIMEOUT', 0, safeErrorMessage(null, 0));
    }
    throw new IdentityApiError('NETWORK_ERROR', 0, safeErrorMessage(null, 0));
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const error = readErrorEnvelope(responseBody);
    const sessionCleared = response.status === 401 && token !== undefined
      ? await invalidateIdentitySession()
      : undefined;
    throw new IdentityApiError(
      error.code ?? 'HTTP_ERROR',
      response.status,
      safeErrorMessage(error.code, response.status),
      sessionCleared,
    );
  }

  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new IdentityApiError(
      'API_CONTRACT',
      response.status,
      'The account service returned a response that this version of FYNX cannot read.',
    );
  }

  const value: unknown = unwrapped.envelope.data;
  if (validate !== undefined && !validate(value)) {
    throw new IdentityApiError(
      'API_CONTRACT',
      response.status,
      'The account service returned incomplete account information.',
    );
  }
  return value as T;
}

function isSessionGrant(value: unknown): value is IdentitySessionGrant {
  const data = asRecord(value);
  return (
    data !== null &&
    typeof data.accessToken === 'string' &&
    TOKEN_PATTERN.test(data.accessToken) &&
    data.tokenType === 'Bearer' &&
    typeof data.expiresAt === 'string' &&
    Number.isFinite(Date.parse(data.expiresAt)) &&
    isIdentityUser(data.user)
  );
}

function isCurrentIdentity(value: unknown): value is { user: IdentityUser } {
  const data = asRecord(value);
  return data !== null && isIdentityUser(data.user);
}

function isLogoutResult(value: unknown): value is { revoked: boolean } {
  const data = asRecord(value);
  return data !== null && typeof data.revoked === 'boolean';
}

function isIdentitySessionsResult(value: unknown): value is { sessions: IdentitySessionRecord[] } {
  const data = asRecord(value);
  return data !== null && Array.isArray(data.sessions) && data.sessions.every((item) => {
    const session = asRecord(item);
    return (
      session !== null &&
      typeof session.id === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(session.id) &&
      (session.deviceLabel === null || typeof session.deviceLabel === 'string') &&
      typeof session.createdAt === 'string' &&
      Number.isFinite(Date.parse(session.createdAt)) &&
      typeof session.lastSeenAt === 'string' &&
      Number.isFinite(Date.parse(session.lastSeenAt)) &&
      typeof session.expiresAt === 'string' &&
      Number.isFinite(Date.parse(session.expiresAt)) &&
      typeof session.current === 'boolean'
    );
  });
}


export async function registerIdentity(
  email: string,
  password: string,
  options: IdentityApiOptions = {},
): Promise<IdentitySessionGrant> {
  return requestIdentity(
    options,
    '/identity/register',
    'POST',
    { email: email.trim(), password },
    undefined,
    isSessionGrant,
  );
}

export async function loginIdentity(
  email: string,
  password: string,
  options: IdentityApiOptions = {},
): Promise<IdentitySessionGrant> {
  return requestIdentity(
    options,
    '/identity/login',
    'POST',
    { email: email.trim(), password },
    undefined,
    isSessionGrant,
  );
}

export async function getCurrentIdentity(
  token: string,
  options: IdentityApiOptions = {},
): Promise<IdentityUser> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
  const result = await requestIdentity(
    options,
    '/identity/me',
    'GET',
    undefined,
    token,
    isCurrentIdentity,
  );
  return result.user;
}

export async function listIdentitySessions(
  token: string,
  options: IdentityApiOptions = {},
): Promise<IdentitySessionRecord[]> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
  const result = await requestIdentity(
    options,
    '/identity/sessions',
    'GET',
    undefined,
    token,
    isIdentitySessionsResult,
  );
  return result.sessions;
}

export async function revokeIdentitySession(
  token: string,
  sessionId: string,
  options: IdentityApiOptions = {},
): Promise<boolean> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new IdentityApiError('INVALID_TOKEN', 0, 'The saved sign-in is invalid. Please sign in again.');
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
    return false;
  }
  const result = await requestIdentity(
    options,
    `/identity/sessions/${sessionId}`,
    'DELETE',
    undefined,
    token,
    isLogoutResult,
  );
  return result.revoked;
}

export async function logoutIdentity(
  token: string,
  options: IdentityApiOptions = {},
): Promise<boolean> {
  if (!TOKEN_PATTERN.test(token)) return false;
  const result = await requestIdentity(
    options,
    '/identity/logout',
    'POST',
    {},
    token,
    isLogoutResult,
  );
  return result.revoked;
}


export interface EmailWorkflowResult {
  readonly status: 'accepted' | 'already_verified' | 'gated' | 'delivery_failed';
  readonly delivery?: string;
  readonly reason?: string;
  readonly expiresAt?: string;
}

export interface RecoveryRequestResult {
  readonly status: 'accepted';
  readonly delivery: 'sent' | 'gated';
  readonly reason?: string;
}

export interface AccountDeletionState {
  readonly id: string;
  readonly status: 'requested' | 'cancelled' | 'completed';
  readonly requestedAt: string;
  readonly scheduledFor: string;
  readonly resolvedAt: string | null;
  readonly completedAt?: string | null;
}

export interface MfaFactor {
  readonly id: string;
  readonly factorType: 'totp' | 'passkey';
  readonly status: 'pending' | 'active';
  readonly label: string | null;
  readonly createdAt: string;
  readonly activatedAt: string | null;
}

function isEmailWorkflowResult(value: unknown): value is EmailWorkflowResult {
  const data = asRecord(value);
  return data !== null && ['accepted', 'already_verified', 'gated', 'delivery_failed'].includes(String(data.status));
}

function isRecoveryRequestResult(value: unknown): value is RecoveryRequestResult {
  const data = asRecord(value);
  return data !== null && data.status === 'accepted' && (data.delivery === 'sent' || data.delivery === 'gated');
}

function isAccountDeletionState(value: unknown): value is AccountDeletionState {
  const data = asRecord(value);
  return data !== null &&
    typeof data.id === 'string' &&
    (data.status === 'requested' || data.status === 'cancelled' || data.status === 'completed') &&
    typeof data.requestedAt === 'string' && Number.isFinite(Date.parse(data.requestedAt)) &&
    typeof data.scheduledFor === 'string' && Number.isFinite(Date.parse(data.scheduledFor)) &&
    (data.resolvedAt === null || (typeof data.resolvedAt === 'string' && Number.isFinite(Date.parse(data.resolvedAt))));
}

function isMfaFactorsResult(value: unknown): value is { factors: MfaFactor[] } {
  const data = asRecord(value);
  return data !== null && Array.isArray(data.factors) && data.factors.every((item) => {
    const factor = asRecord(item);
    return factor !== null && typeof factor.id === 'string' &&
      (factor.factorType === 'totp' || factor.factorType === 'passkey') &&
      (factor.status === 'pending' || factor.status === 'active') &&
      (factor.label === null || typeof factor.label === 'string') &&
      typeof factor.createdAt === 'string' && Number.isFinite(Date.parse(factor.createdAt)) &&
      (factor.activatedAt === null || (typeof factor.activatedAt === 'string' && Number.isFinite(Date.parse(factor.activatedAt))));
  });
}

export async function requestEmailVerification(token: string, options: IdentityApiOptions = {}): Promise<EmailWorkflowResult> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  return requestIdentity(options, '/identity/email-verification/request', 'POST', {}, token, isEmailWorkflowResult);
}

export async function confirmEmailVerification(token: string, verificationToken: string, options: IdentityApiOptions = {}): Promise<{ emailVerified: true }> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  return requestIdentity(options, '/identity/email-verification/confirm', 'POST', { token: verificationToken }, token,
    (value): value is { emailVerified: true } => asRecord(value)?.emailVerified === true);
}

export async function requestPasswordRecovery(email: string, options: IdentityApiOptions = {}): Promise<RecoveryRequestResult> {
  return requestIdentity(options, '/identity/recovery/request', 'POST', { email: email.trim() }, undefined, isRecoveryRequestResult);
}

export async function confirmPasswordRecovery(email: string, token: string, newPassword: string, options: IdentityApiOptions = {}): Promise<{ status: 'password_reset'; revokedSessions: number }> {
  return requestIdentity(options, '/identity/recovery/confirm', 'POST', { email: email.trim(), token, newPassword }, undefined,
    (value): value is { status: 'password_reset'; revokedSessions: number } => {
      const data = asRecord(value);
      return data !== null && data.status === 'password_reset' && Number.isInteger(data.revokedSessions);
    });
}

export async function getAccountDeletionStatus(token: string, options: IdentityApiOptions = {}): Promise<{ active: AccountDeletionState | null }> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  return requestIdentity(options, '/identity/account-deletion', 'GET', undefined, token,
    (value): value is { active: AccountDeletionState | null } => {
      const data = asRecord(value);
      return data !== null && (data.active === null || isAccountDeletionState(data.active));
    });
}

export async function requestAccountDeletion(token: string, password: string, options: IdentityApiOptions = {}): Promise<AccountDeletionState> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  const result = await requestIdentity(options, '/identity/account-deletion', 'POST', { password, confirmation: 'DELETE' }, token,
    (value): value is { deletion: AccountDeletionState } => {
      const data = asRecord(value);
      return data !== null && isAccountDeletionState(data.deletion);
    });
  return result.deletion;
}

export async function cancelAccountDeletion(token: string, options: IdentityApiOptions = {}): Promise<AccountDeletionState> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  const result = await requestIdentity(options, '/identity/account-deletion/cancel', 'POST', {}, token,
    (value): value is { deletion: AccountDeletionState } => {
      const data = asRecord(value);
      return data !== null && isAccountDeletionState(data.deletion);
    });
  return result.deletion;
}

export async function listMfaFactors(token: string, options: IdentityApiOptions = {}): Promise<MfaFactor[]> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  const result = await requestIdentity(options, '/identity/mfa/factors', 'GET', undefined, token, isMfaFactorsResult);
  return result.factors;
}

export async function enrollTotp(token: string, options: IdentityApiOptions = {}): Promise<{ factorId: string; secret: string; otpauthUri: string; activationExpiresAt: string }> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  return requestIdentity(options, '/identity/mfa/totp/enroll', 'POST', {}, token,
    (value): value is { factorId: string; secret: string; otpauthUri: string; activationExpiresAt: string } => {
      const data = asRecord(value);
      return data !== null && typeof data.factorId === 'string' && typeof data.secret === 'string' &&
        typeof data.otpauthUri === 'string' && typeof data.activationExpiresAt === 'string';
    });
}

export async function activateTotp(token: string, factorId: string, code: string, options: IdentityApiOptions = {}): Promise<void> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  await requestIdentity(options, '/identity/mfa/totp/activate', 'POST', { factorId, code }, token,
    (value): value is { factorId: string; status: 'active' } => {
      const data = asRecord(value);
      return data !== null && data.factorId === factorId && data.status === 'active';
    });
}

export async function revokeMfaFactor(token: string, factorId: string, options: IdentityApiOptions = {}): Promise<void> {
  if (!TOKEN_PATTERN.test(token)) throw new IdentityApiError('INVALID_TOKEN', 0, 'Please sign in again.');
  await requestIdentity(options, `/identity/mfa/factors/${factorId}/revoke`, 'POST', {}, token,
    (value): value is { factorId: string; status: 'revoked' } => {
      const data = asRecord(value);
      return data !== null && data.factorId === factorId && data.status === 'revoked';
    });
}

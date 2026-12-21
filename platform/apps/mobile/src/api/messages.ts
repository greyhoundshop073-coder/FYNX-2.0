import { invalidateIdentitySession } from '../security/identity-session';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export interface MessagingApiOptions {
  readonly baseUrl?: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

export interface MessagePeer {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: string;
  readonly avatarMediaId: string | null;
}

export interface MessageSummary {
  readonly id: string;
  readonly kind: 'direct';
  readonly peer: MessagePeer;
  readonly requestState: 'incoming' | 'outgoing' | 'accepted';
  readonly lastMessage: {
    readonly id: string;
    readonly body: string;
    readonly senderUserId: string;
  } | null;
  readonly unreadCount: number;
  readonly updatedAt: string;
}

export interface MessageConversationPage {
  readonly items: readonly MessageSummary[];
  readonly nextCursor: string | null;
}

export interface DirectMessage {
  readonly id: string;
  readonly conversationId: string;
  readonly senderUserId: string;
  readonly kind: 'text';
  readonly body: string;
  readonly createdAt: string;
}

export interface MessageHistoryPage {
  readonly items: readonly DirectMessage[];
  readonly nextCursor: string | null;
}

export interface StartDirectConversationResult {
  readonly conversationId: string;
  readonly message: DirectMessage;
  readonly requestState: 'outgoing' | 'accepted';
}

export class MessagingApiError extends Error {
  constructor(readonly code: string, readonly status: number, message: string) {
    super(message);
    this.name = 'MessagingApiError';
  }
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEFAULT_TIMEOUT_MS = 8000;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function isPeer(value: unknown): value is MessagePeer {
  const peer = asRecord(value);
  return peer !== null &&
    typeof peer.userId === 'string' &&
    typeof peer.username === 'string' &&
    typeof peer.displayName === 'string' &&
    typeof peer.accountType === 'string' &&
    (peer.avatarMediaId === null || typeof peer.avatarMediaId === 'string');
}

function isMessage(value: unknown): value is DirectMessage {
  const message = asRecord(value);
  return message !== null &&
    typeof message.id === 'string' &&
    typeof message.conversationId === 'string' &&
    typeof message.senderUserId === 'string' &&
    message.kind === 'text' &&
    typeof message.body === 'string' &&
    isIsoDate(message.createdAt);
}

function isConversation(value: unknown): value is MessageSummary {
  const item = asRecord(value);
  const last = item === null || item.lastMessage === null ? null : asRecord(item.lastMessage);
  return item !== null &&
    typeof item.id === 'string' &&
    item.kind === 'direct' &&
    isPeer(item.peer) &&
    (item.requestState === 'incoming' || item.requestState === 'outgoing' || item.requestState === 'accepted') &&
    (item.lastMessage === null || (
      last !== null &&
      typeof last.id === 'string' &&
      typeof last.body === 'string' &&
      typeof last.senderUserId === 'string'
    )) &&
    typeof item.unreadCount === 'number' &&
    Number.isInteger(item.unreadCount) &&
    item.unreadCount >= 0 &&
    isIsoDate(item.updatedAt);
}

function isConversationPage(value: unknown): value is MessageConversationPage {
  const page = asRecord(value);
  return page !== null &&
    Array.isArray(page.items) &&
    page.items.every(isConversation) &&
    (page.nextCursor === null || typeof page.nextCursor === 'string');
}

function isHistoryPage(value: unknown): value is MessageHistoryPage {
  const page = asRecord(value);
  return page !== null &&
    Array.isArray(page.items) &&
    page.items.every(isMessage) &&
    (page.nextCursor === null || typeof page.nextCursor === 'string');
}

function isStartResult(value: unknown): value is StartDirectConversationResult {
  const result = asRecord(value);
  return result !== null &&
    typeof result.conversationId === 'string' &&
    isMessage(result.message) &&
    (result.requestState === 'outgoing' || result.requestState === 'accepted');
}

function safeMessage(code: string | null, status: number): string {
  if (code === 'UNAUTHENTICATED') return 'Your FYNX sign-in has expired. Sign in again to view messages.';
  if (code === 'FORBIDDEN') return 'This conversation is not available under the account privacy settings.';
  if (code === 'NOT_FOUND') return 'This conversation is unavailable or you do not have access to it.';
  if (code === 'CONFLICT') return 'This message conflicts with an earlier request. Refresh and try again.';
  if (status === 0) return 'FYNX could not reach the messaging service. Check your connection and try again.';
  return 'FYNX could not complete the messaging request (HTTP ' + status + '). Please try again.';
}

async function request<T>(
  options: MessagingApiOptions,
  path: string,
  method: 'GET' | 'POST',
  token: string,
  body?: object,
  validate?: (value: unknown) => value is T,
): Promise<T> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new MessagingApiError('INVALID_TOKEN', 0, 'Sign in again to view your messages.');
  }
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  let response: Response;
  let responseBody: unknown = null;
  try {
    response = await fetchImpl(baseUrl + path, {
      method,
      headers: {
        accept: 'application/json',
        authorization: 'Bearer ' + token,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: 'no-store',
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    try {
      responseBody = text === '' ? null : JSON.parse(text) as unknown;
    } catch {
      throw new MessagingApiError('INVALID_RESPONSE', response.status, 'The messaging service returned an unreadable response.');
    }
  } catch (error) {
    if (error instanceof MessagingApiError) throw error;
    throw new MessagingApiError(
      controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
      0,
      safeMessage(null, 0),
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const error = readErrorEnvelope(responseBody);
    if (response.status === 401) await invalidateIdentitySession();
    throw new MessagingApiError(error.code ?? 'HTTP_ERROR', response.status, safeMessage(error.code, response.status));
  }

  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new MessagingApiError('API_CONTRACT', response.status, 'The messaging service returned an unsupported response.');
  }
  const data: unknown = unwrapped.envelope.data;
  if (validate !== undefined && !validate(data)) {
    throw new MessagingApiError('API_CONTRACT', response.status, 'The messaging service returned incomplete conversation data.');
  }
  return data as T;
}

function queryString(query: { readonly limit?: number; readonly cursor?: string | null }): string {
  const limit = query.limit ?? 30;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new MessagingApiError('INVALID_LIMIT', 0, 'The message page size is invalid.');
  }
  const params = ['limit=' + String(limit)];
  if (query.cursor) params.push('cursor=' + encodeURIComponent(query.cursor));
  return params.join('&');
}

function validateUuid(value: string): void {
  if (!UUID_PATTERN.test(value)) throw new MessagingApiError('INVALID_ID', 0, 'The conversation or message identifier is invalid.');
}

export async function listMessageConversations(
  token: string,
  query: { readonly limit?: number; readonly cursor?: string | null } = {},
  options: MessagingApiOptions = {},
): Promise<MessageConversationPage> {
  return request(options, '/messages/conversations?' + queryString(query), 'GET', token, undefined, isConversationPage);
}

export async function listConversationMessages(
  token: string,
  conversationId: string,
  query: { readonly limit?: number; readonly cursor?: string | null } = {},
  options: MessagingApiOptions = {},
): Promise<MessageHistoryPage> {
  validateUuid(conversationId);
  return request(
    options,
    '/messages/conversations/' + encodeURIComponent(conversationId) + '/messages?' + queryString(query),
    'GET',
    token,
    undefined,
    isHistoryPage,
  );
}

export async function startDirectConversation(
  token: string,
  input: { readonly recipientUserId: string; readonly body: string; readonly clientMessageId: string },
  options: MessagingApiOptions = {},
): Promise<StartDirectConversationResult> {
  validateUuid(input.recipientUserId);
  validateUuid(input.clientMessageId);
  if (input.body.trim().length < 1 || input.body.length > 4000) {
    throw new MessagingApiError('INVALID_BODY', 0, 'Write a message of up to 4,000 characters.');
  }
  return request(options, '/messages/conversations', 'POST', token, input, isStartResult);
}

export async function sendConversationMessage(
  token: string,
  conversationId: string,
  input: { readonly body: string; readonly clientMessageId: string },
  options: MessagingApiOptions = {},
): Promise<{ readonly conversationId: string; readonly message: DirectMessage; readonly requestState: 'accepted' }> {
  validateUuid(conversationId);
  validateUuid(input.clientMessageId);
  const validate = (value: unknown): value is { conversationId: string; message: DirectMessage; requestState: 'accepted' } => {
    const result = asRecord(value);
    return result !== null &&
      typeof result.conversationId === 'string' &&
      isMessage(result.message) &&
      result.requestState === 'accepted';
  };
  return request(
    options,
    '/messages/conversations/' + encodeURIComponent(conversationId) + '/messages',
    'POST',
    token,
    input,
    validate,
  );
}

async function updateRequest(
  token: string,
  conversationId: string,
  action: 'accept' | 'decline' | 'read',
  options: MessagingApiOptions,
): Promise<void> {
  validateUuid(conversationId);
  await request(options, '/messages/conversations/' + encodeURIComponent(conversationId) + '/' + action, 'POST', token, {});
}

export async function acceptMessageRequest(token: string, conversationId: string, options: MessagingApiOptions = {}): Promise<void> {
  await updateRequest(token, conversationId, 'accept', options);
}

export async function declineMessageRequest(token: string, conversationId: string, options: MessagingApiOptions = {}): Promise<void> {
  await updateRequest(token, conversationId, 'decline', options);
}

export async function markConversationRead(token: string, conversationId: string, options: MessagingApiOptions = {}): Promise<void> {
  await updateRequest(token, conversationId, 'read', options);
}

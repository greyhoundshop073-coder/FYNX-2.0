import { invalidateIdentitySession } from '../security/identity-session';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';

export interface NotificationRecord {
  readonly id: string;
  readonly type: string;
  readonly actor: { readonly id: string } | null;
  readonly target: { readonly type: string; readonly id: string };
  readonly createdAt: string;
  readonly readAt: string | null;
}

export interface NotificationPage {
  readonly items: readonly NotificationRecord[];
  readonly unreadCount: number;
  readonly nextCursor: string | null;
}

export const notificationCategories = [
  'messages', 'social', 'marketplace', 'orders', 'security', 'account', 'financial', 'product_updates',
] as const;
export type NotificationCategory = (typeof notificationCategories)[number];

export interface NotificationPreference {
  readonly category: NotificationCategory;
  readonly inApp: boolean;
  readonly push: boolean;
  readonly locked: boolean;
  readonly lockReason: string | null;
  readonly updatedAt: string | null;
}

export interface NotificationPreferencesSnapshot {
  readonly preferences: readonly NotificationPreference[];
  readonly quietHours: {
    readonly enabled: boolean;
    readonly startLocal: string | null;
    readonly endLocal: string | null;
    readonly timeZone: string | null;
  };
  readonly pushAvailable: boolean;
  readonly pushConsentGranted: boolean;
  readonly pushUnavailableReason: string | null;
}

export interface NotificationPreferenceUpdate {
  readonly category: NotificationCategory;
  readonly inApp?: boolean;
  readonly push?: boolean;
}

export type NotificationQuietHoursPatch =
  | { readonly enabled: false }
  | { readonly enabled: true; readonly startLocal: string; readonly endLocal: string; readonly timeZone: string };

export interface NotificationPreferencesPatch {
  readonly updates: readonly NotificationPreferenceUpdate[];
  readonly quietHours?: NotificationQuietHoursPatch;
  readonly pushConsent?: { readonly action: 'grant'; readonly policyVersion: 'push-delivery-consent-v1' } | { readonly action: 'withdraw' };
}

export interface NotificationApiOptions {
  readonly baseUrl?: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

export class NotificationApiError extends Error {
  constructor(readonly code: string, readonly status: number, message: string) {
    super(message);
    this.name = 'NotificationApiError';
  }
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;
const DEFAULT_TIMEOUT_MS = 8000;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function isNotificationRecord(value: unknown): value is NotificationRecord {
  const record = asRecord(value);
  const actor = record === null ? null : record.actor === null ? null : asRecord(record.actor);
  const target = record === null ? null : asRecord(record.target);
  return record !== null &&
    typeof record.id === 'string' && record.id.length > 0 &&
    typeof record.type === 'string' && record.type.length > 0 &&
    (record.actor === null || (actor !== null && typeof actor.id === 'string')) &&
    target !== null && typeof target.type === 'string' && typeof target.id === 'string' &&
    isIsoDate(record.createdAt) &&
    (record.readAt === null || isIsoDate(record.readAt));
}

function isNotificationPreference(value: unknown): value is NotificationPreference {
  const preference = asRecord(value);
  return preference !== null &&
    notificationCategories.includes(preference.category as NotificationCategory) &&
    typeof preference.inApp === 'boolean' &&
    typeof preference.push === 'boolean' &&
    typeof preference.locked === 'boolean' &&
    (preference.lockReason === null || typeof preference.lockReason === 'string') &&
    (preference.updatedAt === null || isIsoDate(preference.updatedAt));
}

function isNotificationPreferencesSnapshot(value: unknown): value is NotificationPreferencesSnapshot {
  const snapshot = asRecord(value);
  const quietHours = snapshot === null ? null : asRecord(snapshot.quietHours);
  return snapshot !== null &&
    Array.isArray(snapshot.preferences) &&
    snapshot.preferences.length === notificationCategories.length &&
    snapshot.preferences.every(isNotificationPreference) &&
    new Set(snapshot.preferences.map((item) => (item as NotificationPreference).category)).size === notificationCategories.length &&
    quietHours !== null &&
    typeof quietHours.enabled === 'boolean' &&
    (quietHours.startLocal === null || typeof quietHours.startLocal === 'string') &&
    (quietHours.endLocal === null || typeof quietHours.endLocal === 'string') &&
    (quietHours.timeZone === null || typeof quietHours.timeZone === 'string') &&
    typeof snapshot.pushAvailable === 'boolean' &&
    typeof snapshot.pushConsentGranted === 'boolean' &&
    (snapshot.pushUnavailableReason === null || typeof snapshot.pushUnavailableReason === 'string');
}

function isNotificationPage(value: unknown): value is NotificationPage {
  const page = asRecord(value);
  return page !== null &&
    Array.isArray(page.items) && page.items.every(isNotificationRecord) &&
    typeof page.unreadCount === 'number' && Number.isInteger(page.unreadCount) && page.unreadCount >= 0 &&
    (page.nextCursor === null || typeof page.nextCursor === 'string');
}

function safeMessage(code: string | null, status: number): string {
  if (code === 'UNAUTHENTICATED') return 'Your FYNX sign-in has expired. Sign in again to view notifications.';
  if (code === 'SERVICE_UNAVAILABLE') return 'Notifications are temporarily unavailable. Try again shortly.';
  if (status === 0) return 'FYNX could not reach the notification service. Check your connection and try again.';
  return 'FYNX could not load notifications (HTTP ' + status + '). Please try again.';
}

async function request<T>(
  options: NotificationApiOptions,
  path: string,
  method: 'GET' | 'POST' | 'PATCH',
  token: string,
  body?: object,
  validate?: (value: unknown) => value is T,
): Promise<T> {
  if (!TOKEN_PATTERN.test(token)) {
    throw new NotificationApiError('INVALID_TOKEN', 0, 'Sign in again to view your notifications.');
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
      throw new NotificationApiError('INVALID_RESPONSE', response.status, 'The notification service returned an unreadable response.');
    }
  } catch (error) {
    if (error instanceof NotificationApiError) throw error;
    throw new NotificationApiError(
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
    throw new NotificationApiError(error.code ?? 'HTTP_ERROR', response.status, safeMessage(error.code, response.status));
  }
  const unwrapped = unwrapSuccessEnvelope(responseBody);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new NotificationApiError('API_CONTRACT', response.status, 'The notification service returned an unsupported response.');
  }
  const data: unknown = unwrapped.envelope.data;
  if (validate !== undefined && !validate(data)) {
    throw new NotificationApiError('API_CONTRACT', response.status, 'The notification service returned incomplete notification data.');
  }
  return data as T;
}

export async function listNotifications(
  token: string,
  query: { readonly limit?: number; readonly cursor?: string | null } = {},
  options: NotificationApiOptions = {},
): Promise<NotificationPage> {
  const limit = query.limit ?? 20;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new NotificationApiError('INVALID_LIMIT', 0, 'The notification page size is invalid.');
  }
  const params = ['limit=' + String(limit)];
  if (query.cursor) params.push('cursor=' + encodeURIComponent(query.cursor));
  return request(options, '/notifications?' + params.join('&'), 'GET', token, undefined, isNotificationPage);
}

export async function markNotificationsRead(
  token: string,
  ids: readonly string[],
  options: NotificationApiOptions = {},
): Promise<void> {
  if (ids.length < 1 || ids.length > 100 || new Set(ids).size !== ids.length) {
    throw new NotificationApiError('INVALID_IDS', 0, 'Select between 1 and 100 unique notifications.');
  }
  await request(options, '/notifications/read', 'POST', token, { ids });
}

export async function markAllNotificationsRead(
  token: string,
  options: NotificationApiOptions = {},
): Promise<void> {
  await request(options, '/notifications/read-all', 'POST', token, {});
}

export async function getNotificationPreferences(
  token: string,
  options: NotificationApiOptions = {},
): Promise<NotificationPreferencesSnapshot> {
  return request(options, '/notification-preferences', 'GET', token, undefined, isNotificationPreferencesSnapshot);
}

export async function updateNotificationPreferences(
  token: string,
  patch: NotificationPreferencesPatch,
  options: NotificationApiOptions = {},
): Promise<NotificationPreferencesSnapshot> {
  return request(options, '/notification-preferences', 'PATCH', token, patch, isNotificationPreferencesSnapshot);
}

import { DomainError } from '../../platform/errors/domain-error';

export const NOTIFICATION_CATEGORIES = [
  'messages', 'social', 'marketplace', 'orders', 'security', 'account', 'financial', 'product_updates',
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export const LOCKED_NOTIFICATION_CATEGORIES: ReadonlySet<NotificationCategory> = new Set(['security', 'account', 'financial']);
export const PUSH_CONSENT_POLICY_VERSION = 'push-delivery-consent-v1';
export interface NotificationPreferenceUpdate {
  readonly category: NotificationCategory; readonly inApp?: boolean; readonly push?: boolean;
}
export interface QuietHoursUpdate {
  readonly enabled: boolean; readonly startLocal: string | null; readonly endLocal: string | null; readonly timeZone: string | null;
}
export type PushConsentUpdate =
  | { readonly action: 'grant'; readonly policyVersion: typeof PUSH_CONSENT_POLICY_VERSION }
  | { readonly action: 'withdraw' };
export interface NotificationPreferencesPatch {
  readonly updates: readonly NotificationPreferenceUpdate[];
  readonly quietHours?: QuietHoursUpdate;
  readonly pushConsent?: PushConsentUpdate;
}
type RecordValue = Record<string, unknown>;
const isRecord = (value: unknown): value is RecordValue => typeof value === 'object' && value !== null && !Array.isArray(value);
function assertKeys(value: RecordValue, allowed: readonly string[], label: string): void {
  const unsupported = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unsupported.length) throw new DomainError('VALIDATION_FAILED', `${label} contains unsupported fields.`, { fields: unsupported });
}
function isLocalTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
function isTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !value.length || value.length > 64) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: value }).format(new Date(0)); return true; } catch { return false; }
}
export function parseNotificationPreferencesPatch(input: unknown): NotificationPreferencesPatch {
  if (!isRecord(input)) throw new DomainError('VALIDATION_FAILED', 'Notification preference changes must be an object.');
  assertKeys(input, ['updates', 'quietHours', 'pushConsent'], 'Notification preference changes');
  const updates: NotificationPreferenceUpdate[] = [];
  if (input.updates !== undefined) {
    if (!Array.isArray(input.updates) || input.updates.length > NOTIFICATION_CATEGORIES.length)
      throw new DomainError('VALIDATION_FAILED', 'Notification preference updates must be a bounded array.');
    const seen = new Set<NotificationCategory>();
    for (const raw of input.updates) {
      if (!isRecord(raw)) throw new DomainError('VALIDATION_FAILED', 'Each preference update must be an object.');
      assertKeys(raw, ['category', 'inApp', 'push'], 'Notification preference update');
      if (!NOTIFICATION_CATEGORIES.includes(raw.category as NotificationCategory))
        throw new DomainError('VALIDATION_FAILED', 'The notification category is not supported.');
      const category = raw.category as NotificationCategory;
      if (seen.has(category)) throw new DomainError('VALIDATION_FAILED', 'A category may be updated only once per request.');
      seen.add(category);
      if (raw.inApp !== undefined && typeof raw.inApp !== 'boolean')
        throw new DomainError('VALIDATION_FAILED', 'The in-app setting must be a boolean.');
      if (raw.push !== undefined && typeof raw.push !== 'boolean')
        throw new DomainError('VALIDATION_FAILED', 'The push setting must be a boolean.');
      if (raw.inApp === undefined && raw.push === undefined)
        throw new DomainError('VALIDATION_FAILED', 'Each update must change at least one channel.');
      if (LOCKED_NOTIFICATION_CATEGORIES.has(category) && (raw.inApp === false || raw.push === false))
        throw new DomainError('FORBIDDEN', 'Security, account and financial notifications cannot be muted.');
      updates.push({ category, ...(raw.inApp === undefined ? {} : { inApp: raw.inApp }), ...(raw.push === undefined ? {} : { push: raw.push }) });
    }
  }
  let quietHours: QuietHoursUpdate | undefined;
  if (input.quietHours !== undefined) {
    if (!isRecord(input.quietHours)) throw new DomainError('VALIDATION_FAILED', 'Quiet hours must be an object.');
    assertKeys(input.quietHours, ['enabled', 'startLocal', 'endLocal', 'timeZone'], 'Quiet hours');
    if (typeof input.quietHours.enabled !== 'boolean') throw new DomainError('VALIDATION_FAILED', 'Quiet hours enabled must be a boolean.');
    if (!input.quietHours.enabled) {
      if (input.quietHours.startLocal !== undefined || input.quietHours.endLocal !== undefined || input.quietHours.timeZone !== undefined)
        throw new DomainError('VALIDATION_FAILED', 'Disabled quiet hours must not include a schedule.');
      quietHours = { enabled: false, startLocal: null, endLocal: null, timeZone: null };
    } else {
      const startLocal = input.quietHours.startLocal, endLocal = input.quietHours.endLocal, timeZone = input.quietHours.timeZone;
      if (!isLocalTime(startLocal) || !isLocalTime(endLocal) || startLocal === endLocal || !isTimeZone(timeZone))
        throw new DomainError('VALIDATION_FAILED', 'Enabled quiet hours require different HH:mm times and a valid IANA time zone.');
      quietHours = { enabled: true, startLocal, endLocal, timeZone };
    }
  }
  let pushConsent: PushConsentUpdate | undefined;
  if (input.pushConsent !== undefined) {
    if (!isRecord(input.pushConsent)) throw new DomainError('VALIDATION_FAILED', 'Push consent must be an object.');
    assertKeys(input.pushConsent, ['action', 'policyVersion'], 'Push consent');
    if (input.pushConsent.action === 'withdraw' && input.pushConsent.policyVersion === undefined)
      pushConsent = { action: 'withdraw' };
    else if (input.pushConsent.action === 'grant' && input.pushConsent.policyVersion === PUSH_CONSENT_POLICY_VERSION)
      pushConsent = { action: 'grant', policyVersion: PUSH_CONSENT_POLICY_VERSION };
    else throw new DomainError('VALIDATION_FAILED', 'Push consent action or policy version is invalid.');
  }
  if (!updates.length && quietHours === undefined && pushConsent === undefined)
    throw new DomainError('VALIDATION_FAILED', 'At least one notification preference change is required.');
  return { updates, ...(quietHours === undefined ? {} : { quietHours }), ...(pushConsent === undefined ? {} : { pushConsent }) };
}

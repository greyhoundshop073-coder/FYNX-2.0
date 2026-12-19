import { DomainError } from '../../platform/errors/domain-error';

/**
 * P2-007 deep-link destinations.
 *
 * Notification target types are a closed allowlist and target ids are opaque
 * identifiers only. This intentionally does NOT encode arbitrary URLs, query
 * strings or paths: a notification row can therefore never redirect a client to
 * an attacker-controlled or external location. Destination authorization is
 * still enforced by the destination route (authenticated route + resource
 * ownership check) when the app opens the link.
 */
export const NOTIFICATION_TARGET_TYPES = [
  'profile',
  'post',
  'story',
  'video',
  'conversation',
  'group',
  'listing',
  'order',
  'shop',
  'account',
  'ai_task',
] as const;

export type NotificationTargetType = (typeof NOTIFICATION_TARGET_TYPES)[number];

const TARGET_ID_PATTERN = /^[A-Za-z0-9_.:-]{1,128}$/;
const SCHEME = 'fynx://open/';

export interface NotificationTarget {
  targetType: NotificationTargetType;
  targetId: string;
}

export interface NotificationDeepLink {
  targetType: NotificationTargetType;
  targetId: string;
  deepLink: string;
  /** Client route path within the notification-target screen (validated, not user-supplied). */
  path: `/notification-target/${NotificationTargetType}/${string}`;
}

export function parseNotificationTarget(input: unknown): NotificationTarget {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new DomainError('VALIDATION_FAILED', 'Notification target must be an object.', { field: 'target' });
  }
  const record = input as Record<string, unknown>;
  const targetType = record.targetType ?? record.type;
  const targetId = record.targetId ?? record.id;
  if (typeof targetType !== 'string' || !(NOTIFICATION_TARGET_TYPES as readonly string[]).includes(targetType)) {
    throw new DomainError('VALIDATION_FAILED', 'Notification target type is not supported.', { field: 'targetType' });
  }
  if (typeof targetId !== 'string' || !TARGET_ID_PATTERN.test(targetId)) {
    throw new DomainError('VALIDATION_FAILED', 'Notification target id has an invalid format.', { field: 'targetId' });
  }
  return { targetType: targetType as NotificationTargetType, targetId };
}

export function buildNotificationDeepLink(input: unknown): NotificationDeepLink {
  const { targetType, targetId } = parseNotificationTarget(input);
  const deepLink = `${SCHEME}${targetType}/${encodeURIComponent(targetId)}`;
  return {
    targetType,
    targetId,
    deepLink,
    path: `/notification-target/${targetType}/${encodeURIComponent(targetId)}`,
  };
}

/** Parse an incoming fynx:// deep link back into a validated target; rejects external or malformed links. */
export function parseIncomingNotificationDeepLink(link: string): NotificationDeepLink {
  if (typeof link !== 'string' || !link.startsWith(SCHEME)) {
    throw new DomainError('VALIDATION_FAILED', 'Only internal fynx://open/<type>/<id> links are allowed.', { field: 'deepLink' });
  }
  const rest = link.slice(SCHEME.length);
  const parts = rest.split('/');
  if (parts.length !== 2 || parts.some((part) => part === '')) {
    throw new DomainError('VALIDATION_FAILED', 'Deep link must contain exactly a target type and target id.', { field: 'deepLink' });
  }
  let decodedId: string;
  try {
    decodedId = decodeURIComponent(parts[1]!);
  } catch {
    throw new DomainError('VALIDATION_FAILED', 'Deep link target id is not valid URL encoding.', { field: 'deepLink' });
  }
  return buildNotificationDeepLink({ targetType: parts[0], targetId: decodedId });
}

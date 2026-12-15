import { DomainError } from '../../platform/errors/domain-error';
import {
  NOTIFICATION_RECORD_DEFINITIONS,
  type NotificationCategory,
  type NotificationRecordType,
  type NotificationTargetType,
} from '../../platform/events/platform-events';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type RecordValue = Record<string, unknown>;

export interface ParsedNotificationRecordRequest {
  readonly recipientUserId: string;
  readonly type: NotificationRecordType;
  readonly category: NotificationCategory;
  readonly actorUserId: string | null;
  readonly targetType: NotificationTargetType;
  readonly targetId: string;
  readonly dedupeKey: string;
}

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseNotificationRecordRequest(input: unknown): ParsedNotificationRecordRequest {
  if (!isRecord(input)) throw new DomainError('VALIDATION_FAILED', 'Notification record event must be an object.');
  const allowed = ['recipientUserId', 'type', 'actorUserId', 'targetId', 'dedupeKey'];
  const unsupported = Object.keys(input).filter((key) => !allowed.includes(key));
  if (unsupported.length) throw new DomainError('VALIDATION_FAILED', 'Notification record event contains unsupported fields.');

  const recipientUserId = input.recipientUserId;
  if (typeof recipientUserId !== 'string' || !UUID.test(recipientUserId))
    throw new DomainError('VALIDATION_FAILED', 'Notification recipient is invalid.');

  const actorUserId = input.actorUserId;
  if (actorUserId !== null && (typeof actorUserId !== 'string' || !UUID.test(actorUserId)))
    throw new DomainError('VALIDATION_FAILED', 'Notification actor is invalid.');

  const type = input.type;
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(NOTIFICATION_RECORD_DEFINITIONS, type))
    throw new DomainError('VALIDATION_FAILED', 'Notification type is not supported.');
  const definition = NOTIFICATION_RECORD_DEFINITIONS[type as NotificationRecordType];

  const targetId = input.targetId;
  if (typeof targetId !== 'string' || !targetId.trim() || targetId.length > 128 || /[\u0000-\u001f\u007f]/.test(targetId))
    throw new DomainError('VALIDATION_FAILED', 'Notification target is invalid.');

  const dedupeKey = input.dedupeKey;
  if (typeof dedupeKey !== 'string' || !dedupeKey.trim() || dedupeKey.length > 200 || /[\u0000-\u001f\u007f]/.test(dedupeKey))
    throw new DomainError('VALIDATION_FAILED', 'Notification deduplication key is invalid.');

  return Object.freeze({
    recipientUserId,
    type: type as NotificationRecordType,
    category: definition.category,
    actorUserId: actorUserId as string | null,
    targetType: definition.targetType,
    targetId,
    dedupeKey,
  });
}

export function parseNotificationReadIds(input: unknown): readonly string[] {
  if (!isRecord(input)) throw new DomainError('VALIDATION_FAILED', 'Notification read request must be an object.');
  const unsupported = Object.keys(input).filter((key) => key !== 'ids');
  if (unsupported.length) throw new DomainError('VALIDATION_FAILED', 'Notification read request contains unsupported fields.');
  if (!Array.isArray(input.ids) || input.ids.length < 1 || input.ids.length > 100)
    throw new DomainError('VALIDATION_FAILED', 'Notification read request requires between 1 and 100 IDs.');

  const ids: string[] = [];
  const seen = new Set<string>();
  for (const value of input.ids) {
    if (typeof value !== 'string' || !UUID.test(value))
      throw new DomainError('VALIDATION_FAILED', 'Notification ID is invalid.');
    const normalized = value.toLowerCase();
    if (seen.has(normalized)) throw new DomainError('VALIDATION_FAILED', 'Notification IDs must be unique.');
    seen.add(normalized);
    ids.push(normalized);
  }
  return Object.freeze(ids);
}

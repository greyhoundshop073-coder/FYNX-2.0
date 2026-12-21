import { randomUUID } from 'node:crypto';

export const NOTIFICATION_CATEGORIES = [
  'messages', 'social', 'marketplace', 'orders', 'security', 'account', 'financial', 'product_updates',
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

/** Server-owned notification type → category/target mapping; event producers cannot override routing policy. */
export const NOTIFICATION_RECORD_DEFINITIONS = {
  'message.received': { category: 'messages', targetType: 'conversation' },
  'message.mention': { category: 'messages', targetType: 'conversation' },
  'social.reply': { category: 'social', targetType: 'post' },
  'social.reaction': { category: 'social', targetType: 'post' },
  'social.mention': { category: 'social', targetType: 'post' },
  'social.story.reply': { category: 'social', targetType: 'story' },
  'social.story.reaction': { category: 'social', targetType: 'story' },
  'social.group.invitation': { category: 'social', targetType: 'group' },
  'social.group.join_request': { category: 'social', targetType: 'group' },
  'social.group.join_request_result': { category: 'social', targetType: 'group' },
  'marketplace.order.updated': { category: 'orders', targetType: 'order' },
  'marketplace.listing.updated': { category: 'marketplace', targetType: 'listing' },
  'security.sign_in': { category: 'security', targetType: 'account' },
  'account.updated': { category: 'account', targetType: 'account' },
  'ai.task.completed': { category: 'product_updates', targetType: 'ai_task' },
} as const satisfies Record<string, { category: NotificationCategory; targetType: string }>;

export type NotificationRecordType = keyof typeof NOTIFICATION_RECORD_DEFINITIONS;
export type NotificationTargetType =
  (typeof NOTIFICATION_RECORD_DEFINITIONS)[NotificationRecordType]['targetType'];

export const NOTIFICATION_RECORD_REQUESTED_TOPIC = 'notifications.record.requested';
export const MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC = 'media.asset.inspection_requested';
export const IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC = 'identity.account.deletion_requested';

export interface NotificationRecordRequestedPayload {
  readonly recipientUserId: string;
  readonly type: NotificationRecordType;
  readonly actorUserId: string | null;
  readonly targetId: string;
  /** Opaque server-generated dedupe material; never user-authored content or PII. */
  readonly dedupeKey: string;
}

export interface PlatformEventPayloadMap {
  'identity.user.registered': { readonly userId: string; readonly emailVerified: boolean };
  'media.asset.ready': { readonly assetId: string; readonly ownerUserId: string; readonly mediaKind: 'image' | 'video' | 'audio' };
  'media.asset.inspection_requested': { readonly assetId: string };
  'identity.account.deletion_requested': { readonly userId: string; readonly deletionRequestId: string };
  'notifications.delivery.requested': { readonly userId: string; readonly notificationId: string; readonly category: string };
  'notifications.record.requested': NotificationRecordRequestedPayload;
  'system.echo.requested': { readonly message: string };
}

export type PlatformEventTopic = keyof PlatformEventPayloadMap;

export interface PlatformEvent<Topic extends PlatformEventTopic = PlatformEventTopic> {
  readonly eventId: string;
  readonly topic: Topic;
  readonly schemaVersion: 1;
  readonly occurredAt: string;
  readonly correlationId: string | null;
  readonly payload: PlatformEventPayloadMap[Topic];
}

export function createPlatformEvent<Topic extends PlatformEventTopic>(
  topic: Topic,
  payload: PlatformEventPayloadMap[Topic],
  correlationId: string | null = null,
): PlatformEvent<Topic> {
  return Object.freeze({
    eventId: randomUUID(),
    topic,
    schemaVersion: 1,
    occurredAt: new Date().toISOString(),
    correlationId,
    payload,
  });
}

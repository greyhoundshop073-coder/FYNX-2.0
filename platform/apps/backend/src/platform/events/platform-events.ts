import { randomUUID } from 'node:crypto';

export interface PlatformEventPayloadMap {
  'identity.user.registered': { readonly userId: string; readonly emailVerified: boolean };
  'media.asset.ready': { readonly assetId: string; readonly ownerUserId: string; readonly mediaKind: 'image' | 'video' | 'audio' };
  'notifications.delivery.requested': { readonly userId: string; readonly notificationId: string; readonly category: string };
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

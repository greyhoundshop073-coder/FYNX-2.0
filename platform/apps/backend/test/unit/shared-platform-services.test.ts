import { FeatureFlagsService } from '../../src/platform/feature-flags/feature-flags.service';
import { loadEnv } from '../../src/platform/env';
import { createPlatformEvent } from '../../src/platform/events/platform-events';
import {
  createPageResult,
  decodePageCursor,
  encodePageCursor,
  parsePaginationQuery,
} from '../../src/platform/contracts/pagination';
import { API_VERSION } from '../../src/platform/contracts/api-envelope';
import {
  DisabledNotificationProvider,
  type NotificationMessage,
} from '../../src/platform/notifications/notification-provider';
import { NotificationsService } from '../../src/platform/notifications/notifications.service';
import type { EnvService } from '../../src/platform/env';

const DATABASE_URL = 'postgres://fynx:fynx@127.0.0.1:5432/fynx';

describe('shared platform contracts', () => {
  it('keeps the existing API v1 envelope contract stable', () => {
    expect(API_VERSION).toBe('1');
  });

  it('validates bounded page sizes and opaque cursors', () => {
    expect(parsePaginationQuery({}).limit).toBe(20);
    expect(parsePaginationQuery({ limit: '50' })).toEqual({ limit: 50, cursor: null });
    expect(() => parsePaginationQuery({ limit: '101' })).toThrow(/between 1 and 100/);
    expect(() => parsePaginationQuery({ limit: ['10'] })).toThrow(/integer/);

    const cursor = encodePageCursor(['2026-12-12T00:00:00.000Z', 'item-42']);
    expect(decodePageCursor(cursor)).toEqual(['2026-12-12T00:00:00.000Z', 'item-42']);
    expect(parsePaginationQuery({ cursor })).toEqual({ limit: 20, cursor });
    expect(() => decodePageCursor('not-a-valid-cursor!')).toThrow(/cursor is invalid/);
  });

  it('uses limit-plus-one rows to construct a stable next cursor', () => {
    const result = createPageResult(
      [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
      2,
      (item) => [item.id],
    );
    expect(result.items.map((item) => item.id)).toEqual(['a', 'b']);
    expect(result.hasMore).toBe(true);
    expect(decodePageCursor(result.nextCursor!)).toEqual(['b']);
    expect(createPageResult([{ id: 'only' }], 2, (item) => [item.id])).toMatchObject({
      hasMore: false,
      nextCursor: null,
    });
  });

  it('creates versioned typed platform event envelopes', () => {
    const event = createPlatformEvent('identity.user.registered', {
      userId: 'user-1',
      emailVerified: false,
    }, 'request-1');
    expect(event).toMatchObject({
      topic: 'identity.user.registered',
      schemaVersion: 1,
      correlationId: 'request-1',
      payload: { userId: 'user-1', emailVerified: false },
    });
    expect(event.eventId).toMatch(/^[0-9a-f-]{36}$/);
    expect(Number.isNaN(Date.parse(event.occurredAt))).toBe(false);
  });
});

describe('default-off feature flags', () => {
  it('does not enable product flags unless they are explicitly allow-listed', () => {
    const env = loadEnv({ DATABASE_URL });
    const flags = new FeatureFlagsService({ env } as EnvService);
    expect(flags.isEnabled('marketplace')).toBe(false);
    expect(Object.values(flags.snapshot()).every((enabled) => !enabled)).toBe(true);

    const enabledEnv = loadEnv({ DATABASE_URL, FYNX_FEATURE_FLAGS: 'marketplace,notifications' });
    const enabled = new FeatureFlagsService({ env: enabledEnv } as EnvService);
    expect(enabled.isEnabled('marketplace')).toBe(true);
    expect(enabled.isEnabled('notifications')).toBe(true);
    expect(enabled.isEnabled('ai_assistant')).toBe(false);
  });
});

describe('notification provider boundary', () => {
  it('returns explicit disabled status instead of claiming push delivery', async () => {
    const provider = new DisabledNotificationProvider();
    const service = new NotificationsService(provider);
    const message: NotificationMessage = {
      notificationId: 'notification-1',
      userId: 'user-1',
      category: 'security',
      title: 'Security alert',
      body: 'A new sign-in was detected.',
      idempotencyKey: 'notify-user-1-security-1',
    };
    expect(service.isPushConfigured()).toBe(false);
    await expect(service.dispatch(message)).resolves.toEqual({
      status: 'disabled',
      reason: 'provider_not_configured',
    });
  });

  it('requires a recipient, notification ID and idempotency key', async () => {
    const service = new NotificationsService(new DisabledNotificationProvider());
    await expect(service.dispatch({
      notificationId: 'notification-1',
      userId: 'user-1',
      category: 'security',
      title: 'Alert',
      body: 'Alert',
      idempotencyKey: '',
    })).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
  });
});

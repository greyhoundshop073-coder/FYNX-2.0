import { describe, expect, it, jest } from '@jest/globals';
import {
  hashDeviceToken,
  parseDeviceTokenInput,
} from '../../src/modules/notifications/notification-device-tokens.policy';
import { NotificationDeviceTokensService } from '../../src/modules/notifications/notification-device-tokens.service';

const VALID_TOKEN = 'fcm-token_abcdefghijklmnopqrstuvwxyz0123456789:APA91bExample';
const USER_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_USER_ID = '00000000-0000-4000-8000-000000000002';
const DEVICE_ID = '00000000-0000-4000-8000-0000000000d1';

type Row = Record<string, unknown>;
type Handler = (sql: string, values?: unknown[]) => { rows: Row[]; rowCount: number };

function make(handler: Handler) {
  const query = jest.fn(async (sql: string, values?: unknown[]) => handler(sql, values));
  const database = { withTransaction: jest.fn(async (_m: string, fn: (tx: { query: typeof query }) => Promise<unknown>) => fn({ query })) };
  return { service: new NotificationDeviceTokensService(database as never), query };
}

describe('device-token input policy (P2-007)', () => {
  it('accepts a valid provider token and trims the label', () => {
    expect(parseDeviceTokenInput({ platform: 'android', token: VALID_TOKEN, deviceLabel: '  Pixels  ' }))
      .toEqual({ platform: 'android', token: VALID_TOKEN, deviceLabel: 'Pixels' });
  });

  it('accepts a missing label as null', () => {
    expect(parseDeviceTokenInput({ platform: 'ios', token: VALID_TOKEN })).toEqual({
      platform: 'ios', token: VALID_TOKEN, deviceLabel: null,
    });
  });

  it('rejects unsupported platforms, short tokens, forbidden characters and control labels', () => {
    for (const body of [
      { platform: 'windows', token: VALID_TOKEN },
      { platform: 'ios', token: 'too-short' },
      { platform: 'ios', token: `${VALID_TOKEN}\n` },
      { platform: 'ios', token: VALID_TOKEN, deviceLabel: 'bad\u0000label' },
      { platform: 'ios', token: VALID_TOKEN, deviceLabel: 'x'.repeat(121) },
      null,
      [],
    ]) {
      expect(() => parseDeviceTokenInput(body)).toThrow();
    }
  });

  it('hashes tokens for lookup so the raw token is not used as the index key', () => {
    expect(hashDeviceToken(VALID_TOKEN)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashDeviceToken(VALID_TOKEN)).not.toContain(VALID_TOKEN);
  });
});

describe('NotificationDeviceTokensService ownership and limits (P2-007)', () => {
  it('rejects a token already registered by another account instead of reassigning it', async () => {
    const { service } = make((sql) => {
      if (sql.includes('SELECT id')) return { rows: [{ id: DEVICE_ID, user_id: OTHER_USER_ID, platform: 'ios', device_label: null, last_seen_at: new Date(), created_at: new Date() }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.register(USER_ID, { platform: 'ios', token: VALID_TOKEN }))
      .rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('enforces the active-device cap before inserting', async () => {
    const { service } = make((sql) => {
      if (sql.includes('SELECT id')) return { rows: [], rowCount: 0 };
      if (sql.includes('count(*)')) return { rows: [{ count: '10' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.register(USER_ID, { platform: 'web', token: VALID_TOKEN }))
      .rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('registers a new device and never returns the raw token', async () => {
    const { service } = make((sql) => {
      if (sql.includes('SELECT id')) return { rows: [], rowCount: 0 };
      if (sql.includes('count(*)')) return { rows: [{ count: '1' }], rowCount: 1 };
      if (sql.includes('INSERT INTO notification_device_tokens')) {
        return { rows: [{ id: DEVICE_ID, user_id: USER_ID, platform: 'ios', device_label: 'Phone', last_seen_at: new Date('2026-12-16T10:00:00Z'), created_at: new Date('2026-12-16T10:00:00Z') }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    });
    const registered = await service.register(USER_ID, { platform: 'ios', token: VALID_TOKEN, deviceLabel: 'Phone' });
    expect(registered).toEqual({
      id: DEVICE_ID, platform: 'ios', deviceLabel: 'Phone',
      lastSeenAt: '2026-12-16T10:00:00.000Z', createdAt: '2026-12-16T10:00:00.000Z',
    });
    expect(JSON.stringify(registered)).not.toContain(VALID_TOKEN);
  });

  it('re-refreshes an existing token owned by the same user', async () => {
    const { service } = make((sql) => {
      if (sql.includes('SELECT id')) return { rows: [{ id: DEVICE_ID, user_id: USER_ID, platform: 'ios', device_label: null, last_seen_at: new Date(), created_at: new Date() }], rowCount: 1 };
      if (sql.includes('UPDATE notification_device_tokens')) return { rows: [{ id: DEVICE_ID, user_id: USER_ID, platform: 'ios', device_label: 'New', last_seen_at: new Date(), created_at: new Date() }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.register(USER_ID, { platform: 'ios', token: VALID_TOKEN, deviceLabel: 'New' }))
      .resolves.toMatchObject({ id: DEVICE_ID, deviceLabel: 'New' });
  });

  it('revokes only an owned active token and clears the stored raw token', async () => {
    const seen: string[] = [];
    const { service } = make((sql) => {
      seen.push(sql);
      return { rows: [], rowCount: 0 };
    });
    await expect(service.revoke(USER_ID, DEVICE_ID)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(seen[0]).toContain('user_id = $2');
    expect(seen[0]).toContain('device_token = NULL');
  });

  it('validates the device id format before querying', async () => {
    const { service, query } = make(() => ({ rows: [], rowCount: 0 }));
    await expect(service.revoke(USER_ID, 'abc')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(query).not.toHaveBeenCalled();
  });

  it('revokeAll scopes updates to the calling user and reports the count', async () => {
    let seenSql = '';
    const { service } = make((sql) => {
      seenSql = sql;
      return { rows: [{ id: DEVICE_ID }], rowCount: 2 };
    });
    await expect(service.revokeAll(USER_ID)).resolves.toEqual({ revokedCount: 2 });
    expect(seenSql).toContain('WHERE user_id = $1 AND revoked_at IS NULL');
  });
});

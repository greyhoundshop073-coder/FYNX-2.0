import { describe, expect, it, vi } from 'vitest';
import { EXPECTED_API_VERSION } from '../src/api/health';
import { getNotificationPreferences, updateNotificationPreferences } from '../src/api/notifications';

const token = 'b'.repeat(43);
const snapshot = {
  preferences: [
    { category: 'messages', inApp: true, push: false, locked: false, lockReason: null, updatedAt: null },
    { category: 'social', inApp: true, push: false, locked: false, lockReason: null, updatedAt: null },
    { category: 'marketplace', inApp: true, push: false, locked: false, lockReason: null, updatedAt: null },
    { category: 'orders', inApp: true, push: false, locked: false, lockReason: null, updatedAt: null },
    { category: 'security', inApp: true, push: false, locked: true, lockReason: 'Required notifications cannot be muted.', updatedAt: null },
    { category: 'account', inApp: true, push: false, locked: true, lockReason: 'Required notifications cannot be muted.', updatedAt: null },
    { category: 'financial', inApp: true, push: false, locked: true, lockReason: 'Required notifications cannot be muted.', updatedAt: null },
    { category: 'product_updates', inApp: true, push: false, locked: false, lockReason: null, updatedAt: null },
  ],
  quietHours: { enabled: false, startLocal: null, endLocal: null, timeZone: null },
  pushAvailable: false,
  pushConsentGranted: false,
  pushUnavailableReason: 'provider_not_configured',
};

function response(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify({ data, meta: { apiVersion: EXPECTED_API_VERSION, requestId: 'req-preferences-1' } }),
  } as unknown as Response;
}

describe('notification preferences API client', () => {
  it('loads all server-owned categories, locks and provider status', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(snapshot));
    const loaded = await getNotificationPreferences(token, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    });
    expect(loaded).toMatchObject({ pushAvailable: false, pushUnavailableReason: 'provider_not_configured' });
    expect(loaded.preferences).toHaveLength(8);
    expect(loaded.preferences[0]).toMatchObject({ category: 'messages' });
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/notification-preferences');
    expect(fetchImpl.mock.calls[0]?.[1]?.headers).toMatchObject({ authorization: 'Bearer ' + token });
    expect(fetchImpl.mock.calls[0]?.[1]?.cache).toBe('no-store');
  });

  it('sends a category and quiet-hours patch and validates the server response', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(snapshot));
    await updateNotificationPreferences(token, {
      updates: [{ category: 'messages', inApp: false }],
      quietHours: { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' },
    }, { baseUrl: 'https://api.fynx.test/api/v1', fetchImpl: fetchImpl as typeof fetch });
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/notification-preferences');
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('PATCH');
    expect(JSON.parse(String(fetchImpl.mock.calls[0]?.[1]?.body))).toMatchObject({
      updates: [{ category: 'messages', inApp: false }],
      quietHours: { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' },
    });
  });

  it('rejects malformed preference snapshots and invalid tokens before network access', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({ ...snapshot, preferences: [] }));
    await expect(getNotificationPreferences(token, { fetchImpl: fetchImpl as typeof fetch })).rejects.toMatchObject({ code: 'API_CONTRACT' });
    await expect(getNotificationPreferences('bad-token', { fetchImpl: fetchImpl as typeof fetch })).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
  });
});

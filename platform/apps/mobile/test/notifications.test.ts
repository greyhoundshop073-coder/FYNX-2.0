import { describe, expect, it, vi } from 'vitest';
const invalidateIdentitySessionMock = vi.hoisted(() => vi.fn(async () => true));
vi.mock('../src/security/identity-session', () => ({ invalidateIdentitySession: invalidateIdentitySessionMock }));
import { invalidateIdentitySession } from '../src/security/identity-session';
import { EXPECTED_API_VERSION } from '../src/api/health';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationsRead,
  NotificationApiError,
} from '../src/api/notifications';

const token = 'a'.repeat(43);
const record = {
  id: '00000000-0000-4000-8000-000000000001',
  type: 'security.sign_in',
  actor: { id: '00000000-0000-4000-8000-000000000002' },
  target: { type: 'account', id: '00000000-0000-4000-8000-000000000002' },
  createdAt: '2026-12-12T10:00:00.000Z',
  readAt: null,
};

function response(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, text: async () => body === null ? '' : JSON.stringify(body) } as unknown as Response;
}
function envelope(data: unknown): unknown {
  return { data, meta: { apiVersion: EXPECTED_API_VERSION, requestId: 'req-notifications-1' } };
}

describe('notification API client', () => {
  it('loads the authenticated, server-owned notification page and unread count', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ items: [record], unreadCount: 1, nextCursor: null })));
    await expect(listNotifications(token, { limit: 1 }, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toMatchObject({ unreadCount: 1, items: [{ id: record.id, readAt: null }] });
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe('https://api.fynx.test/api/v1/notifications?limit=1');
    expect(init?.headers).toMatchObject({ authorization: 'Bearer ' + token, accept: 'application/json' });
    expect(init?.cache).toBe('no-store');
  });

  it('rejects malformed page data and API-version drift', async () => {
    const malformed = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ items: [], unreadCount: -1, nextCursor: null })));
    await expect(listNotifications(token, {}, { fetchImpl: malformed as typeof fetch })).rejects.toBeInstanceOf(NotificationApiError);
    const wrongVersion = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({ data: { items: [], unreadCount: 0, nextCursor: null }, meta: { apiVersion: '2' } }));
    await expect(listNotifications(token, {}, { fetchImpl: wrongVersion as typeof fetch })).rejects.toMatchObject({ code: 'API_CONTRACT' });
  });

  it('uses recipient-scoped POST endpoints and accepts only the 204 mutation contract', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(null, 204));
    await markNotificationsRead(token, [record.id], { baseUrl: 'https://api.fynx.test/api/v1', fetchImpl: fetchImpl as typeof fetch });
    await markAllNotificationsRead(token, { baseUrl: 'https://api.fynx.test/api/v1', fetchImpl: fetchImpl as typeof fetch });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/notifications/read');
    expect(JSON.parse(String(fetchImpl.mock.calls[0]?.[1]?.body))).toEqual({ ids: [record.id] });
    expect(fetchImpl.mock.calls[1]?.[0]).toBe('https://api.fynx.test/api/v1/notifications/read-all');
  });

  it('rejects malformed tokens, page sizes and duplicate read IDs before network access', async () => {
    const fetchImpl = vi.fn();
    await expect(listNotifications('bad-token', {}, { fetchImpl: fetchImpl as typeof fetch })).rejects.toMatchObject({ code: 'INVALID_TOKEN' });
    await expect(listNotifications(token, { limit: 101 }, { fetchImpl: fetchImpl as typeof fetch })).rejects.toMatchObject({ code: 'INVALID_LIMIT' });
    await expect(markNotificationsRead(token, [record.id, record.id], { fetchImpl: fetchImpl as typeof fetch })).rejects.toMatchObject({ code: 'INVALID_IDS' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('invalidates the saved session on 401 and maps the error to a safe user-facing message', async () => {
    invalidateIdentitySessionMock.mockClear();
    const unauthorized = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({ error: { code: 'UNAUTHENTICATED', message: 'secret details' } }, 401));
    await expect(listNotifications(token, {}, { fetchImpl: unauthorized as typeof fetch })).rejects.toMatchObject({
      status: 401,
      message: 'Your FYNX sign-in has expired. Sign in again to view notifications.',
    });
    expect(invalidateIdentitySession).toHaveBeenCalledOnce();
    const offline = vi.fn(async () => { throw new Error('network down'); });
    await expect(listNotifications(token, {}, { fetchImpl: offline as typeof fetch })).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});

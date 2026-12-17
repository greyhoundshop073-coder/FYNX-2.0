import { describe, expect, it, vi } from 'vitest';
const invalidateIdentitySessionMock = vi.hoisted(() => vi.fn(async () => true));
vi.mock('../src/security/identity-session', () => ({ invalidateIdentitySession: invalidateIdentitySessionMock }));
import { invalidateIdentitySession } from '../src/security/identity-session';
import { EXPECTED_API_VERSION } from '../src/api/health';
import {
  IdentityApiError,
  getCurrentIdentity,
  listIdentitySessions,
  loginIdentity,
  logoutIdentity,
  registerIdentity,
  revokeIdentitySession,
  type IdentityUser,
} from '../src/api/identity';

function response(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function envelope(data: unknown): unknown {
  return { data, meta: { apiVersion: EXPECTED_API_VERSION, requestId: 'req-identity-123' } };
}

const user: IdentityUser = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'member@example.test',
  role: 'member',
  createdAt: '2026-12-11T00:00:00.000Z',
};
const grant = {
  accessToken: 'a'.repeat(43),
  tokenType: 'Bearer',
  expiresAt: '2027-01-10T00:00:00.000Z',
  user,
};

describe('identity API client', () => {
  it('registers with the backend contract and validates the returned grant', async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request, _init?: RequestInit) => response(envelope(grant)));
    await expect(registerIdentity('  MEMBER@example.test ', 'a-secure-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toEqual(grant);

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe('https://api.fynx.test/api/v1/identity/register');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({
      email: 'MEMBER@example.test',
      password: 'a-secure-password',
    });
    expect(init?.headers).toMatchObject({ accept: 'application/json', 'content-type': 'application/json' });
  });

  it('logs in with the Bearer-compatible response and does not keep a token in a URL', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope(grant)));
    await loginIdentity('member@example.test', 'a-secure-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    });
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/identity/login');
    expect(String(fetchImpl.mock.calls[0]?.[0])).not.toContain(grant.accessToken);
  });

  it('loads the current identity with the token in the Authorization header', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ user })));
    await expect(getCurrentIdentity(grant.accessToken, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toEqual(user);

    const init = fetchImpl.mock.calls[0]?.[1];
    expect(init?.method).toBe('GET');
    expect(init?.headers).toMatchObject({ authorization: `Bearer ${grant.accessToken}` });
    expect(init?.body).toBeUndefined();
  });

  it('revokes the current session using the authenticated logout endpoint', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ revoked: true })));
    await expect(logoutIdentity(grant.accessToken, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toBe(true);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/identity/logout');
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('POST');
  });

  it('lists authenticated sessions with validated metadata and never puts the token in the URL', async () => {
    const sessions = [{
      id: '00000000-0000-4000-8000-000000000010',
      deviceLabel: 'Android phone',
      createdAt: '2026-12-15T12:00:00.000Z',
      lastSeenAt: '2026-12-16T12:00:00.000Z',
      expiresAt: '2027-01-14T12:00:00.000Z',
      current: true,
    }];
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ sessions })));
    await expect(listIdentitySessions(grant.accessToken, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toEqual(sessions);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/identity/sessions');
    expect(fetchImpl.mock.calls[0]?.[1]?.headers).toMatchObject({
      authorization: `Bearer ${grant.accessToken}`,
    });
    expect(String(fetchImpl.mock.calls[0]?.[0])).not.toContain(grant.accessToken);
  });

  it('revokes a selected other session with DELETE and validates the response', async () => {
    const sessionId = '00000000-0000-4000-8000-000000000010';
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ revoked: true })));
    await expect(revokeIdentitySession(grant.accessToken, sessionId, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toBe(true);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe(`https://api.fynx.test/api/v1/identity/sessions/${sessionId}`);
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('DELETE');
  });

  it('does not send malformed session identifiers to the backend', async () => {
    const fetchImpl = vi.fn();
    await expect(revokeIdentitySession(grant.accessToken, 'not-a-uuid', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).resolves.toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('uses safe, non-sensitive errors instead of echoing backend internals', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'internal SQL detail with password=do-not-display',
        requestId: 'req-identity-123',
      },
    }, 401));
    await expect(loginIdentity('member@example.test', 'wrong-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toMatchObject({
      code: 'UNAUTHENTICATED',
      status: 401,
      message: 'The email address or password is incorrect, or the saved session has expired.',
    });
  });

  it('clears and broadcasts an expired protected session when /identity/me returns 401', async () => {
    invalidateIdentitySessionMock.mockClear();
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({
      error: { code: 'UNAUTHENTICATED', message: 'expired' },
    }, 401));
    await expect(getCurrentIdentity(grant.accessToken, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toMatchObject({ status: 401, sessionCleared: true });
    expect(invalidateIdentitySession).toHaveBeenCalledOnce();
  });

  it('rejects a response without a valid opaque bearer token or user object', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(envelope({ ...grant, accessToken: 'not-a-token' })));
    await expect(loginIdentity('member@example.test', 'a-secure-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toBeInstanceOf(IdentityApiError);
  });

  it('keeps the request deadline active while reading a slow response body', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => ({
      ok: true,
      status: 200,
      text: () => new Promise<string>((_resolve, reject) => {
        const signal = init?.signal;
        if (signal === undefined || signal === null) {
          reject(new Error('The request abort signal was not supplied.'));
          return;
        }
        signal.addEventListener('abort', () => reject(new Error('Response body aborted.')), { once: true });
      }),
    } as Response));

    await expect(loginIdentity('member@example.test', 'a-secure-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
      timeoutMs: 5,
    })).rejects.toMatchObject({
      code: 'TIMEOUT',
      status: 0,
    });
  });

  it('rejects an API version mismatch rather than accepting a different contract', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({
      data: grant,
      meta: { apiVersion: '2', requestId: 'req-identity-123' },
    }));
    await expect(loginIdentity('member@example.test', 'a-secure-password', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toMatchObject({ code: 'API_CONTRACT' });
  });
});

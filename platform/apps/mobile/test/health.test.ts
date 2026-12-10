import { describe, expect, it } from 'vitest';
import {
  DEFAULT_API_BASE_URL,
  checkBackendHealth,
  resolveApiBaseUrl,
} from '../src/api/health';

interface Call {
  readonly url: string;
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  } as unknown as Response;
}

function scriptedFetch(responses: readonly Response[], calls: Call[] = []): typeof fetch {
  let index = 0;
  const impl = (url: string) => {
    calls.push({ url });
    const response = responses[index];
    index += 1;
    if (response === undefined) {
      return Promise.reject(new Error(`unexpected request ${url}`));
    }
    return Promise.resolve(response);
  };
  return impl as unknown as typeof fetch;
}

const liveness = { status: 'ok', service: 'fynx-api', uptimeSeconds: 42.5 };
const readiness = {
  status: 'ready',
  checks: { database: { ok: true, latencyMs: 3 } },
};

describe('api base url', () => {
  it('falls back to the local backend and trims a trailing slash', () => {
    expect(resolveApiBaseUrl('')).toBe(DEFAULT_API_BASE_URL);
    expect(resolveApiBaseUrl('http://localhost:3000/api/v1/')).toBe('http://localhost:3000/api/v1');
    expect(resolveApiBaseUrl('https://api.fynx.app/api/v1')).toBe('https://api.fynx.app/api/v1');
  });

  it('refuses a non-http candidate rather than calling an unexpected origin', () => {
    expect(resolveApiBaseUrl('file:///etc/passwd')).toBe(DEFAULT_API_BASE_URL);
    expect(resolveApiBaseUrl('not a url')).toBe(DEFAULT_API_BASE_URL);
  });
});

describe('mobile to backend round trip', () => {
  it('reports ok only after liveness and PostgreSQL readiness both pass', async () => {
    const calls: Call[] = [];
    let clock = 0;
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse(liveness), jsonResponse(readiness)], calls),
      now: () => {
        clock += 2;
        return clock;
      },
    });

    expect(calls.map((call) => call.url)).toEqual([
      'http://api.test/api/v1/health',
      'http://api.test/api/v1/health/ready',
    ]);
    expect(result.phase).toBe('ok');
    if (result.phase === 'ok') {
      expect(result.snapshot.service).toBe('fynx-api');
      expect(result.snapshot.uptimeSeconds).toBe(42.5);
      expect(result.snapshot.databaseLatencyMs).toBe(3);
      expect(result.snapshot.baseUrl).toBe('http://api.test/api/v1');
    }
  });

  it('reports an error when the API answers with a failure status', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse({ error: 'down' }, 503)]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('503');
    }
  });

  it('reports an error when the payload does not match the contract', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse({ status: 'degraded' })]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('did not match the API contract');
    }
  });

  it('reports offline when the API cannot be reached at all', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: (() => Promise.reject(new TypeError('Network request failed'))) as unknown as typeof fetch,
    });
    expect(result.phase).toBe('offline');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('Could not reach the backend');
    }
  });

  it('reports an error when the API is up but PostgreSQL is not ready', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([
        jsonResponse(liveness),
        jsonResponse({ status: 'not_ready' }, 503),
      ]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('PostgreSQL is not ready');
    }
  });

  it('reports a timeout as an error instead of hanging the screen', async () => {
    const hanging = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
      })) as unknown as typeof fetch;

    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      timeoutMs: 10,
      fetchImpl: hanging,
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('timed out');
    }
  });

  it('never throws, so a screen always has a state to render', async () => {
    const outcomes = await Promise.all([
      checkBackendHealth({
        baseUrl: 'http://api.test/api/v1',
        fetchImpl: (() => Promise.reject(new Error('boom'))) as unknown as typeof fetch,
      }),
      checkBackendHealth({
        baseUrl: 'http://api.test/api/v1',
        fetchImpl: scriptedFetch([jsonResponse('not json', 200)]),
      }),
    ]);
    expect(outcomes.map((outcome) => outcome.phase)).toEqual(['offline', 'error']);
  });
});

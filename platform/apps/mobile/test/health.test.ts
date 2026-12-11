import { describe, expect, it } from 'vitest';
import {
  DEFAULT_API_BASE_URL,
  EXPECTED_API_VERSION,
  checkBackendHealth,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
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

/** Exactly what the backend's ResponseEnvelopeInterceptor emits. */
function envelope<T>(data: T, apiVersion = EXPECTED_API_VERSION): unknown {
  return { data, meta: { requestId: 'req-abc-123', apiVersion } };
}

const livenessData = { status: 'ok', service: 'fynx-api', uptimeSeconds: 42.5 };
const readinessData = {
  status: 'ready',
  checks: { database: { ok: true, latencyMs: 3, serverVersion: '17.6' } },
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

describe('success envelope', () => {
  it('accepts the documented { data, meta } shape and exposes version metadata', () => {
    const result = unwrapSuccessEnvelope(envelope(livenessData));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.envelope.data).toEqual(livenessData);
      expect(result.envelope.apiVersion).toBe(EXPECTED_API_VERSION);
      expect(result.envelope.requestId).toBe('req-abc-123');
    }
  });

  it('rejects a root-shaped payload, which is the defect that broke the live round trip', () => {
    const result = unwrapSuccessEnvelope(livenessData);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain('no "data" field');
    }
  });

  it('rejects a missing or non-object data field', () => {
    expect(unwrapSuccessEnvelope({ meta: { apiVersion: '1' } })).toMatchObject({ ok: false });
    expect(unwrapSuccessEnvelope({ data: 'ok', meta: { apiVersion: '1' } })).toMatchObject({
      ok: false,
    });
    expect(unwrapSuccessEnvelope({ data: [livenessData], meta: { apiVersion: '1' } })).toMatchObject(
      { ok: false },
    );
  });

  it('rejects a missing meta object or missing apiVersion', () => {
    const noMeta = unwrapSuccessEnvelope({ data: livenessData });
    expect(noMeta.ok).toBe(false);
    if (!noMeta.ok) {
      expect(noMeta.reason).toContain('"meta"');
    }
    const noVersion = unwrapSuccessEnvelope({ data: livenessData, meta: { requestId: 'r' } });
    expect(noVersion.ok).toBe(false);
    if (!noVersion.ok) {
      expect(noVersion.reason).toContain('apiVersion');
    }
  });

  it('rejects an unexpected API version so silent contract drift cannot pass', () => {
    const result = unwrapSuccessEnvelope(envelope(livenessData, '2'));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain('expected "1"');
    }
  });
});

describe('error envelope', () => {
  it('reads code and message without exposing the rest of the body', () => {
    expect(
      readErrorEnvelope({ error: { code: 'SERVICE_UNAVAILABLE', message: 'PostgreSQL down' } }),
    ).toEqual({ code: 'SERVICE_UNAVAILABLE', message: 'PostgreSQL down' });
    expect(readErrorEnvelope({ nope: true })).toEqual({ code: null, message: null });
  });
});

describe('mobile to backend round trip', () => {
  it('reports ok only after enveloped liveness and PostgreSQL readiness both pass', async () => {
    const calls: Call[] = [];
    let clock = 0;
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch(
        [jsonResponse(envelope(livenessData)), jsonResponse(envelope(readinessData))],
        calls,
      ),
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
      expect(result.snapshot.databaseServerVersion).toBe('17.6');
      expect(result.snapshot.baseUrl).toBe('http://api.test/api/v1');
      expect(result.snapshot.apiVersion).toBe(EXPECTED_API_VERSION);
      expect(result.snapshot.requestId).toBe('req-abc-123');
    }
  });

  it('reports an error when the API answers with an error envelope', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([
        jsonResponse({ error: { code: 'INTERNAL', message: 'boom', requestId: 'r' } }, 503),
      ]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('503');
      expect(result.message).toContain('INTERNAL');
    }
  });

  it('reports an error for a root-shaped payload instead of accepting it', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse(livenessData)]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('did not match the API contract');
      expect(result.message).toContain('"data"');
    }
  });

  it('reports an error when the envelope carries an invalid status', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse(envelope({ status: 'degraded', service: 's' }))]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('did not match the API contract');
    }
  });

  it('reports an error when the envelope carries the wrong API version', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([jsonResponse(envelope(livenessData, '2'))]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('expected "1"');
    }
  });

  it('reports an error when readiness data is malformed', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: scriptedFetch([
        jsonResponse(envelope(livenessData)),
        jsonResponse(envelope({ status: 'ready', checks: { database: { ok: false } } })),
      ]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('/health/ready');
    }
  });

  it('reports offline when the API cannot be reached at all', async () => {
    const result = await checkBackendHealth({
      baseUrl: 'http://api.test/api/v1',
      fetchImpl: (() =>
        Promise.reject(new TypeError('Network request failed'))) as unknown as typeof fetch,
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
        jsonResponse(envelope(livenessData)),
        jsonResponse(
          { error: { code: 'SERVICE_UNAVAILABLE', message: 'PostgreSQL is not reachable' } },
          503,
        ),
      ]),
    });
    expect(result.phase).toBe('error');
    if (result.phase !== 'ok') {
      expect(result.message).toContain('PostgreSQL is not ready');
      expect(result.message).toContain('SERVICE_UNAVAILABLE');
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

import {
  ConfigurationError,
  DEFAULT_SESSION_TTL_MS,
  MAX_SESSION_TTL_MS,
  MIN_SESSION_TTL_MS,
  describeConfig,
  loadConfig,
  sessionTtlMs,
} from '../src/config';
import { buildErrorBody, errorCodeForStatus, requestIdFor } from '../src/http/api-errors';
import { POC_MIGRATIONS } from '../src/migrations';
import { RateLimiter, RATE_LIMIT_POLICIES, resolveRateLimitPolicy } from '../src/rate-limit';
import {
  bearerToken,
  boundedInteger,
  rejectUnsupportedFields,
  requireIdempotencyKey,
  requireObject,
} from '../src/validation';

describe('configuration safety', () => {
  const baseEnv = { POC_MODE: 'true', DATABASE_URL: 'postgres://poc@localhost:5432/poc' };

  it('refuses to start without POC_MODE=true', () => {
    expect(() => loadConfig({})).toThrow(ConfigurationError);
    expect(() => loadConfig({ POC_MODE: 'false' })).toThrow(/POC_MODE=true is required/);
  });

  it('refuses a production-like process without a database URL', () => {
    expect(() => loadConfig({ POC_MODE: 'true', NODE_ENV: 'production' })).toThrow(
      /without DATABASE_URL/,
    );
    expect(() =>
      loadConfig({ ...baseEnv, NODE_ENV: 'production' }),
    ).not.toThrow();
  });

  it('rejects malformed numeric limits instead of silently defaulting', () => {
    expect(() => loadConfig({ ...baseEnv, POC_RATE_LIMIT_DEFAULT_MAX: 'many' })).toThrow(
      ConfigurationError,
    );
    expect(() => loadConfig({ ...baseEnv, POC_RATE_LIMIT_DEFAULT_MAX: '0' })).toThrow(
      /between 1 and 100000/,
    );
    expect(() => loadConfig({ ...baseEnv, POC_SESSION_TTL_MS: '10' })).toThrow(ConfigurationError);
  });

  it('bounds the session lifetime and defaults to a short window', () => {
    expect(loadConfig(baseEnv).sessionTtlMs).toBe(DEFAULT_SESSION_TTL_MS);
    expect(sessionTtlMs({ POC_SESSION_TTL_MS: String(MIN_SESSION_TTL_MS) })).toBe(MIN_SESSION_TTL_MS);
    expect(sessionTtlMs({ POC_SESSION_TTL_MS: String(MAX_SESSION_TTL_MS) })).toBe(MAX_SESSION_TTL_MS);
    expect(() => sessionTtlMs({ POC_SESSION_TTL_MS: String(MAX_SESSION_TTL_MS + 1) })).toThrow(
      ConfigurationError,
    );
  });

  it('never exposes connection strings or secrets in the runtime summary', () => {
    const summary = describeConfig(
      loadConfig({ ...baseEnv, POC_WEBHOOK_SECRET: 'a'.repeat(40) }),
    );
    const serialized = JSON.stringify(summary);
    expect(serialized).not.toContain('postgres://');
    expect(serialized).not.toContain('a'.repeat(40));
    expect(summary).toMatchObject({
      pocMode: true,
      databaseConfigured: true,
      webhookSecretConfigured: true,
    });
  });
});

describe('API error envelope', () => {
  it('maps statuses to stable client codes', () => {
    expect(errorCodeForStatus(400)).toBe('bad_request');
    expect(errorCodeForStatus(401)).toBe('unauthorized');
    expect(errorCodeForStatus(403)).toBe('forbidden');
    expect(errorCodeForStatus(404)).toBe('not_found');
    expect(errorCodeForStatus(409)).toBe('conflict');
    expect(errorCodeForStatus(429)).toBe('too_many_requests');
    expect(errorCodeForStatus(503)).toBe('service_unavailable');
    expect(errorCodeForStatus(500)).toBe('internal_error');
    expect(errorCodeForStatus(418)).toBe('bad_request');
  });

  it('keeps validation messages but hides server faults in production', () => {
    expect(buildErrorBody(400, 'limit must be between 1 and 100', 'req-12345678', true)).toEqual({
      error: {
        code: 'bad_request',
        message: 'limit must be between 1 and 100',
        requestId: 'req-12345678',
      },
    });

    const hidden = buildErrorBody(
      500,
      'relation "fynx_poc_sessions" does not exist',
      'req-12345678',
      true,
    );
    expect(hidden.error.message).toBe('Internal server error');
    expect(JSON.stringify(hidden)).not.toContain('fynx_poc_sessions');
    expect(hidden.error.code).toBe('internal_error');
  });

  it('keeps 5xx detail visible in the isolated POC for debugging', () => {
    const body = buildErrorBody(500, 'POC migration 0002_session_rotation failed', 'req-12345678', false);
    expect(body.error.message).toContain('0002_session_rotation');
  });

  it('accepts only a bounded, safe client-supplied request id', () => {
    expect(requestIdFor({ 'x-request-id': 'abc-123_DEF.45:6' })).toBe('abc-123_DEF.45:6');
    const injected = requestIdFor({ 'x-request-id': 'bad id with spaces' });
    expect(injected).not.toBe('bad id with spaces');
    expect(injected).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('shared request validation', () => {
  it('normalizes bearer tokens and rejects unusable ones', () => {
    expect(bearerToken('Bearer demo-token-user-a')).toBe('demo-token-user-a');
    expect(bearerToken('Bearer   demo-token-user-a  ')).toBe('demo-token-user-a');
    expect(bearerToken('Basic demo-token-user-a')).toBeUndefined();
    expect(bearerToken('Bearer ')).toBeUndefined();
    expect(bearerToken(`Bearer ${'x'.repeat(513)}`)).toBeUndefined();
    expect(bearerToken(undefined)).toBeUndefined();
  });

  it('rejects non-object payloads and unsupported fields', () => {
    expect(() => requireObject(null)).toThrow('Request payload must be an object');
    expect(() => requireObject([1, 2])).toThrow('Request payload must be an object');
    expect(() =>
      rejectUnsupportedFields({ body: 'hi', recipientId: 'user-b' }, ['body'], 'unsupported'),
    ).toThrow('unsupported');
    expect(() =>
      rejectUnsupportedFields({ body: 'hi' }, ['body', 'contextProductId'], 'unsupported'),
    ).not.toThrow();
  });

  it('bounds idempotency keys and integers with stable messages', () => {
    expect(requireIdempotencyKey('  key-1  ')).toBe('key-1');
    expect(() => requireIdempotencyKey('')).toThrow(/idempotency key/);
    expect(() => requireIdempotencyKey('k'.repeat(129))).toThrow(/idempotency key/);
    expect(boundedInteger(undefined, 'limit', { min: 1, max: 50, fallback: 20 })).toBe(20);
    expect(boundedInteger('7', 'limit', { min: 1, max: 50 })).toBe(7);
    expect(() => boundedInteger('0', 'limit', { min: 1, max: 50 })).toThrow(
      'limit must be an integer between 1 and 50',
    );
    expect(() => boundedInteger('2.5', 'limit', { min: 1, max: 50 })).toThrow(
      'limit must be an integer between 1 and 50',
    );
  });
});

describe('rate limiter', () => {
  it('allows the configured budget and blocks the next request in the window', () => {
    const limiter = new RateLimiter();
    try {
      const now = 1_000;
      expect(limiter.check('bucket:token:a', 2, 60_000, now).allowed).toBe(true);
      expect(limiter.check('bucket:token:a', 2, 60_000, now + 1).allowed).toBe(true);
      const blocked = limiter.check('bucket:token:a', 2, 60_000, now + 2);
      expect(blocked.allowed).toBe(false);
      expect(blocked.remaining).toBe(0);
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
      expect(limiter.check('bucket:token:a', 2, 60_000, now + 60_001).allowed).toBe(true);
    } finally {
      limiter.onModuleDestroy();
    }
  });

  it('keeps principals in separate buckets', () => {
    const limiter = new RateLimiter();
    try {
      expect(limiter.check('identity:token:a', 1, 60_000).allowed).toBe(true);
      expect(limiter.check('identity:token:a', 1, 60_000).allowed).toBe(false);
      expect(limiter.check('identity:token:b', 1, 60_000).allowed).toBe(true);
      expect(limiter.check('other:token:a', 1, 60_000).allowed).toBe(true);
    } finally {
      limiter.onModuleDestroy();
    }
  });

  it('prunes expired windows so an abuser cannot grow memory without bound', () => {
    const limiter = new RateLimiter();
    try {
      for (let index = 0; index < 100; index += 1) {
        limiter.check(`identity:ip:10.0.0.${index}`, 5, 1_000, 0);
      }
      expect(limiter.size()).toBe(100);
      limiter.prune(2_000);
      expect(limiter.size()).toBe(0);
    } finally {
      limiter.onModuleDestroy();
    }
  });

  it('lets the environment tighten a bucket and ignores invalid overrides', () => {
    expect(resolveRateLimitPolicy('session-refresh', {})).toEqual(
      RATE_LIMIT_POLICIES['session-refresh'],
    );
    expect(
      resolveRateLimitPolicy('session-refresh', { POC_RATE_LIMIT_SESSION_REFRESH_MAX: '2' }).limit,
    ).toBe(2);
    expect(
      resolveRateLimitPolicy('session-refresh', { POC_RATE_LIMIT_SESSION_REFRESH_MAX: 'nope' }).limit,
    ).toBe(RATE_LIMIT_POLICIES['session-refresh'].limit);
  });
});

describe('schema migrations', () => {
  it('are uniquely identified, ordered and non-empty', () => {
    const ids = POC_MIGRATIONS.map((migration) => migration.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...ids].sort());
    for (const migration of POC_MIGRATIONS) {
      expect(migration.statements.length).toBeGreaterThan(0);
      expect(migration.statements.join('\n')).not.toMatch(/DROP\s+TABLE/i);
    }
  });

  it('records rotation metadata needed for reuse detection', () => {
    const statements = POC_MIGRATIONS.flatMap((migration) => migration.statements).join('\n');
    expect(statements).toContain('family_id');
    expect(statements).toContain('rotation');
    expect(statements).toContain('replaced_by');
    expect(statements).toContain('fynx_poc_sessions_family_idx');
  });
});

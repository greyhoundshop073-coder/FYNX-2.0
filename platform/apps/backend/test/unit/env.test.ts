import { EnvError, loadEnv } from '../../src/platform/env';

const VALID_URL = 'postgres://fynx:fynx@127.0.0.1:5432/fynx';

describe('environment contract', () => {
  it('requires DATABASE_URL because PostgreSQL is the durable source of truth', () => {
    expect(() => loadEnv({})).toThrow(EnvError);
    try {
      loadEnv({});
    } catch (error) {
      const issues = (error as EnvError).issues.join(' ');
      expect(issues).toContain('DATABASE_URL is required');
    }
  });

  it('rejects a non-PostgreSQL connection string instead of falling back to memory', () => {
    expect(() => loadEnv({ DATABASE_URL: 'mysql://root@127.0.0.1/fynx' })).toThrow(
      /must start with postgres/,
    );
  });

  it('applies documented defaults without inventing configuration', () => {
    const env = loadEnv({ DATABASE_URL: VALID_URL });
    expect(env.port).toBe(3000);
    expect(env.apiPrefix).toBe('api');
    expect(env.apiDefaultVersion).toBe('1');
    expect(env.outboxBatchSize).toBe(25);
    expect(env.outboxMaxAttempts).toBe(5);
    expect(env.outboxLockSeconds).toBe(60);
    expect(env.workerId).toMatch(/^worker-\d+$/);
  });

  it('reports every invalid value at once rather than failing one at a time', () => {
    try {
      loadEnv({ PORT: 'abc', OUTBOX_BATCH_SIZE: '0', NODE_ENV: 'staging' });
      throw new Error('expected loadEnv to throw');
    } catch (error) {
      const issues = (error as EnvError).issues;
      expect(issues).toHaveLength(4);
      expect(issues.join(' ')).toContain('PORT');
      expect(issues.join(' ')).toContain('OUTBOX_BATCH_SIZE');
      expect(issues.join(' ')).toContain('NODE_ENV');
      expect(issues.join(' ')).toContain('DATABASE_URL');
    }
  });

  it('requires a private rate-limit key in production and rejects weak configured keys', () => {
    expect(() => loadEnv({ DATABASE_URL: VALID_URL, NODE_ENV: 'production' })).toThrow(
      /IDENTITY_RATE_LIMIT_SECRET is required/,
    );
    expect(() => loadEnv({
      DATABASE_URL: VALID_URL,
      NODE_ENV: 'production',
      IDENTITY_RATE_LIMIT_SECRET: 'too-short',
    })).toThrow(/at least 32 UTF-8 bytes/);
    expect(loadEnv({
      DATABASE_URL: VALID_URL,
      NODE_ENV: 'production',
      IDENTITY_RATE_LIMIT_SECRET: 'production-secret-key-with-at-least-32-bytes',
    }).identityRateLimitSecret).toBe('production-secret-key-with-at-least-32-bytes');
  });

  it('keeps metrics disabled unless a sufficiently long bearer token is configured', () => {
    expect(() => loadEnv({ DATABASE_URL: VALID_URL, METRICS_TOKEN: 'too-short' })).toThrow(/METRICS_TOKEN/);
    const env = loadEnv({ DATABASE_URL: VALID_URL, METRICS_TOKEN: 'm'.repeat(32) });
    expect(env.metricsToken).toBe('m'.repeat(32));
  });

  it('keeps future product flags disabled by default and validates explicit allow-list flags', () => {
    expect(loadEnv({ DATABASE_URL: VALID_URL }).enabledFeatureFlags).toEqual([]);
    expect(loadEnv({ DATABASE_URL: VALID_URL, FYNX_FEATURE_FLAGS: 'marketplace,notifications,marketplace' }).enabledFeatureFlags)
      .toEqual(['marketplace', 'notifications']);
    expect(() => loadEnv({ DATABASE_URL: VALID_URL, FYNX_FEATURE_FLAGS: 'wallet,unknown' })).toThrow(/unsupported flag/);
  });

  it('is immutable so configuration cannot drift mid-request', () => {
    const env = loadEnv({ DATABASE_URL: VALID_URL, PORT: '8080' });
    expect(Object.isFrozen(env)).toBe(true);
    expect(env.port).toBe(8080);
  });
});

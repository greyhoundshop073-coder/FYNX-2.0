import { Injectable } from '@nestjs/common';
import { SUPPORTED_FEATURE_FLAGS, type FeatureFlag } from './feature-flags/feature-flag.constants';

export type NodeEnv = 'development' | 'test' | 'production';

/**
 * Runtime configuration for the backend process.
 *
 * PostgreSQL is the durable source of truth (DEC-043), so DATABASE_URL is the
 * only hard requirement. Everything else has a documented, bounded default so a
 * developer can run the process without inventing configuration.
 */
export interface AppEnv {
  readonly nodeEnv: NodeEnv;
  readonly serviceName: string;
  readonly port: number;
  readonly databaseUrl: string;
  readonly apiPrefix: string;
  readonly apiDefaultVersion: string;
  readonly outboxPollMs: number;
  readonly outboxBatchSize: number;
  readonly outboxMaxAttempts: number;
  readonly outboxLockSeconds: number;
  readonly workerId: string;
  readonly identityRateLimitSecret: string;
  /** Optional bearer token; metrics endpoint stays disabled until configured. */
  readonly metricsToken: string | null;
  /**
   * Optional 32+ byte key material for encrypting TOTP secrets at rest.
   * MFA enrollment stays safely gated (SERVICE_UNAVAILABLE) until configured.
   */
  readonly identityMfaEncryptionKey: string | null;
  /**
   * Number of trusted reverse-proxy hops in front of the process. Zero (the
   * default) means Express ignores X-Forwarded-* headers entirely. Never set an
   * unbounded trust-proxy value.
   */
  readonly trustProxyHops: number;
  readonly enabledFeatureFlags: readonly FeatureFlag[];
}

export class EnvError extends Error {
  constructor(readonly issues: string[]) {
    super(`Invalid environment configuration:\n- ${issues.join('\n- ')}`);
    this.name = 'EnvError';
  }
}

interface IntRule {
  min: number;
  max: number;
  fallback: number;
}

function readInteger(
  name: string,
  raw: string | undefined,
  rule: IntRule,
  issues: string[],
): number {
  if (raw === undefined || raw.trim() === '') return rule.fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < rule.min || parsed > rule.max) {
    issues.push(
      `${name} must be an integer between ${rule.min} and ${rule.max} (received "${raw}")`,
    );
    return rule.fallback;
  }
  return parsed;
}

const NODE_ENVS: readonly NodeEnv[] = ['development', 'test', 'production'];

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const issues: string[] = [];

  const nodeEnvRaw = (source.NODE_ENV ?? 'development').trim();
  if (!NODE_ENVS.includes(nodeEnvRaw as NodeEnv)) {
    issues.push(`NODE_ENV must be one of ${NODE_ENVS.join(', ')} (received "${nodeEnvRaw}")`);
  }
  const nodeEnv = (NODE_ENVS.includes(nodeEnvRaw as NodeEnv) ? nodeEnvRaw : 'development') as NodeEnv;

  const databaseUrl = (source.DATABASE_URL ?? '').trim();
  if (databaseUrl === '') {
    issues.push('DATABASE_URL is required: PostgreSQL is the authoritative durable store');
  } else if (!/^postgres(ql)?:\/\//.test(databaseUrl)) {
    issues.push('DATABASE_URL must start with postgres:// or postgresql://');
  }

  const port = readInteger('PORT', source.PORT, { min: 1, max: 65535, fallback: 3000 }, issues);
  const outboxPollMs = readInteger(
    'OUTBOX_POLL_MS',
    source.OUTBOX_POLL_MS,
    { min: 50, max: 60000, fallback: 500 },
    issues,
  );
  const outboxBatchSize = readInteger(
    'OUTBOX_BATCH_SIZE',
    source.OUTBOX_BATCH_SIZE,
    { min: 1, max: 500, fallback: 25 },
    issues,
  );
  const outboxMaxAttempts = readInteger(
    'OUTBOX_MAX_ATTEMPTS',
    source.OUTBOX_MAX_ATTEMPTS,
    { min: 1, max: 50, fallback: 5 },
    issues,
  );
  const outboxLockSeconds = readInteger(
    'OUTBOX_LOCK_SECONDS',
    source.OUTBOX_LOCK_SECONDS,
    { min: 5, max: 3600, fallback: 60 },
    issues,
  );
  const trustProxyHops = readInteger(
    'TRUST_PROXY_HOPS',
    source.TRUST_PROXY_HOPS,
    { min: 0, max: 5, fallback: 0 },
    issues,
  );

  // A keyed digest prevents the login-throttle table from storing raw email
  // addresses or reversible, dictionary-searchable plain SHA-256 hashes.
  // Production must provide a private, stable key; non-production gets a
  // clearly local-only fallback so CI/developers need no external secret.
  const configuredRateLimitSecret = (source.IDENTITY_RATE_LIMIT_SECRET ?? '').trim();
  if (configuredRateLimitSecret !== '' && Buffer.byteLength(configuredRateLimitSecret, 'utf8') < 32) {
    issues.push('IDENTITY_RATE_LIMIT_SECRET must contain at least 32 UTF-8 bytes.');
  }
  if (nodeEnv === 'production' && configuredRateLimitSecret === '') {
    issues.push('IDENTITY_RATE_LIMIT_SECRET is required in production for privacy-safe login throttling.');
  }
  const identityRateLimitSecret = configuredRateLimitSecret || 'fynx-local-development-only-rate-limit-key-not-for-production';

  const metricsToken = (source.METRICS_TOKEN ?? '').trim();
  if (metricsToken !== '' && metricsToken.length < 32) {
    issues.push('METRICS_TOKEN must contain at least 32 characters when configured');
  }

  const mfaEncryptionKey = (source.IDENTITY_MFA_ENCRYPTION_KEY ?? '').trim();
  if (mfaEncryptionKey !== '' && Buffer.byteLength(mfaEncryptionKey, 'utf8') < 32) {
    issues.push('IDENTITY_MFA_ENCRYPTION_KEY must contain at least 32 UTF-8 bytes when configured');
  }

  const requestedFlags = (source.FYNX_FEATURE_FLAGS ?? '').split(',').map((value) => value.trim()).filter(Boolean);
  const supportedFlags = new Set<string>(SUPPORTED_FEATURE_FLAGS);
  const unknownFlags = requestedFlags.filter((flag) => !supportedFlags.has(flag));
  for (const flag of unknownFlags) issues.push(`FYNX_FEATURE_FLAGS contains unsupported flag "${flag}".`);
  const enabledFeatureFlags = [...new Set(requestedFlags.filter((flag): flag is FeatureFlag => supportedFlags.has(flag)))];

  if (issues.length > 0) throw new EnvError(issues);

  return Object.freeze({
    nodeEnv,
    serviceName: (source.SERVICE_NAME ?? 'fynx-api').trim() || 'fynx-api',
    port,
    databaseUrl,
    apiPrefix: (source.API_PREFIX ?? 'api').trim() || 'api',
    apiDefaultVersion: (source.API_DEFAULT_VERSION ?? '1').trim() || '1',
    outboxPollMs,
    outboxBatchSize,
    outboxMaxAttempts,
    outboxLockSeconds,
    workerId: (source.WORKER_ID ?? `worker-${process.pid}`).trim() || `worker-${process.pid}`,
    identityRateLimitSecret,
    metricsToken: metricsToken || null,
    identityMfaEncryptionKey: mfaEncryptionKey || null,
    trustProxyHops,
    enabledFeatureFlags: Object.freeze(enabledFeatureFlags),
  });
}

@Injectable()
export class EnvService {
  /**
   * Read at construction from process.env. The parameter must not be a Nest
   * injection token: a constructor parameter typed as ProcessEnv would make the
   * container look for an `Object` provider and fail to boot the application.
   */
  readonly env: AppEnv = loadEnv(process.env);
}

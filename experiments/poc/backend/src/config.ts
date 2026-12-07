/**
 * Validated backend configuration for the isolated FYNX POC.
 *
 * Rules enforced here:
 *  - The synthetic POC backend refuses to start without POC_MODE=true.
 *  - A production-like process (NODE_ENV=production) must also have a database
 *    URL, so an accidental deployment cannot serve synthetic demo identities.
 *  - Numeric limits fail fast instead of silently falling back to a value the
 *    operator did not choose.
 *  - Secret values are never returned by describeConfig(), so they cannot be
 *    logged or exposed through a diagnostics endpoint.
 */

export type RateLimitSettings = {
  /** Window length shared by all buckets unless a bucket overrides it. */
  windowMs: number;
  /** Requests allowed per window for endpoints without a specific policy. */
  defaultMax: number;
  /** Credential-issuing endpoints get a much tighter budget. */
  refreshMax: number;
  /** Money-adjacent webhook deliveries. */
  webhookMax: number;
  /** Chat writes are the most likely abuse target after auth endpoints. */
  messagingMax: number;
  /** Read-heavy discovery endpoints. */
  readMax: number;
};

export type BackendConfig = {
  pocMode: boolean;
  productionLike: boolean;
  databaseUrl: string | null;
  webhookSecretConfigured: boolean;
  sessionTtlMs: number;
  rateLimit: RateLimitSettings;
  network: NetworkSettings;
};

export type NetworkSettings = {
  /** Interface the HTTP listener binds to. */
  host: string;
  port: number;
  /** Exact origins allowed to call the API from a browser. Empty means none. */
  corsOrigins: string[];
  /** True only when the operator explicitly allowed a non-loopback bind. */
  remoteBindAcknowledged: boolean;
};

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

function envInt(
  env: NodeJS.ProcessEnv,
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  if (!/^\d+$/.test(raw.trim())) {
    throw new ConfigurationError(`${name} must be a whole number between ${min} and ${max}`);
  }
  const parsed = Number(raw.trim());
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new ConfigurationError(`${name} must be a whole number between ${min} and ${max}`);
  }
  return parsed;
}

/** Bounded integer reader shared by services that cannot take the full config. */
export function boundedEnvInt(
  env: NodeJS.ProcessEnv,
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  return envInt(env, name, fallback, min, max);
}

export const MIN_SESSION_TTL_MS = 60_000;export const MAX_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): BackendConfig {
  const pocMode = env.POC_MODE === 'true';
  if (!pocMode) {
    throw new ConfigurationError(
      'FYNX POC backend refuses to start: POC_MODE=true is required for the isolated synthetic environment',
    );
  }

  const productionLike = env.NODE_ENV === 'production';
  const databaseUrl = env.DATABASE_URL && env.DATABASE_URL.trim() !== '' ? env.DATABASE_URL.trim() : null;
  if (productionLike && !databaseUrl) {
    throw new ConfigurationError(
      'FYNX POC backend refuses to start in NODE_ENV=production without DATABASE_URL',
    );
  }

  const webhookSecret = env.POC_WEBHOOK_SECRET;
  const webhookSecretConfigured =
    typeof webhookSecret === 'string' && webhookSecret.length >= 32;

  const windowMs = envInt(env, 'POC_RATE_LIMIT_WINDOW_MS', 60_000, 1_000, 60 * 60 * 1000);
  const rateLimit: RateLimitSettings = {
    windowMs,
    defaultMax: envInt(env, 'POC_RATE_LIMIT_DEFAULT_MAX', 600, 1, 100_000),
    refreshMax: envInt(env, 'POC_RATE_LIMIT_REFRESH_MAX', 10, 1, 10_000),
    webhookMax: envInt(env, 'POC_RATE_LIMIT_WEBHOOK_MAX', 300, 1, 100_000),
    messagingMax: envInt(env, 'POC_RATE_LIMIT_MESSAGING_MAX', 240, 1, 100_000),
    readMax: envInt(env, 'POC_RATE_LIMIT_READ_MAX', 300, 1, 100_000),
  };

  return {
    pocMode,
    productionLike,
    databaseUrl,
    webhookSecretConfigured,
    sessionTtlMs: envInt(
      env,
      'POC_SESSION_TTL_MS',
      DEFAULT_SESSION_TTL_MS,
      MIN_SESSION_TTL_MS,
      MAX_SESSION_TTL_MS,
    ),
    rateLimit,
  };
}

/**
 * Safe runtime summary. Contains booleans and numbers only: no connection
 * strings, tokens or webhook secrets.
 */
export function describeConfig(config: BackendConfig): Record<string, unknown> {
  return {
    pocMode: config.pocMode,
    productionLike: config.productionLike,
    databaseConfigured: config.databaseUrl !== null,
    webhookSecretConfigured: config.webhookSecretConfigured,
    sessionTtlMs: config.sessionTtlMs,
    rateLimit: { ...config.rateLimit },
  };
}

/**
 * Network posture for the isolated POC.
 *
 * The backend is a local validation harness, not a public service, so it binds
 * to loopback unless an operator deliberately opts in to a wider address for
 * authorized mobile testing. CORS is an explicit allowlist: a wildcard or an
 * implied "any origin" is refused, because the POC carries bearer tokens.
 */

/** Reads the session lifetime for services that cannot receive the config. */
export function sessionTtlMs(env: NodeJS.ProcessEnv = process.env): number {
  return envInt(env, 'POC_SESSION_TTL_MS', DEFAULT_SESSION_TTL_MS, MIN_SESSION_TTL_MS, MAX_SESSION_TTL_MS);
}

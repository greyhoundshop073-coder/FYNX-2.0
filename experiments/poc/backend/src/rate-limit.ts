import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  OnModuleDestroy,
  ServiceUnavailableException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHash } from 'node:crypto';

/**
 * Fixed-window, per-principal rate limiting for the isolated POC.
 *
 * Keys are derived from a SHA-256 prefix of the bearer token (never the token
 * itself) or, for anonymous callers, the socket address.
 *
 * Two stores exist:
 *  - `local`: an in-process Map. Correct for a single process and for unit
 *    tests, but each API instance would otherwise keep its own budget.
 *  - `redis`: a shared counter so N API instances enforce one budget. The
 *    increment and the window expiry are one atomic Lua script, so concurrent
 *    requests cannot both observe the same pre-increment value.
 *
 * Redis failure policy (POC_RATE_LIMIT_REDIS_FAILURE_POLICY):
 *  - `fail-closed` (default): the request is rejected with 503 and
 *    `code: rate_limit_unavailable`. Limits are never silently bypassed, and a
 *    dead Redis cannot turn into an unlimited-traffic window.
 *  - `local-degrade`: the process falls back to its own window and stamps
 *    `x-fynx-rate-limit-degraded: local` on the response, so the caller and the
 *    logs can see that the shared budget was not enforced. This is a deliberate,
 *    observable degradation, never a silent one.
 */

export type RateLimitBucket =
  | 'default'
  | 'session-refresh'
  | 'messaging-send'
  | 'messaging-read'
  | 'marketplace-read'
  | 'marketplace-write'
  | 'private-resource'
  | 'identity'
  | 'health'
  | 'webhook';

type BasePolicy = { limit: number; windowMs: number };

export const RATE_LIMIT_KEY = 'fynx:rate-limit-bucket';

export const RATE_LIMIT_POLICIES: Record<RateLimitBucket, BasePolicy> = {
  default: { limit: 600, windowMs: 60_000 },
  'session-refresh': { limit: 10, windowMs: 60_000 },
  'messaging-send': { limit: 240, windowMs: 60_000 },
  'messaging-read': { limit: 300, windowMs: 60_000 },
  'marketplace-read': { limit: 300, windowMs: 60_000 },
  'marketplace-write': { limit: 120, windowMs: 60_000 },
  'private-resource': { limit: 300, windowMs: 60_000 },
  identity: { limit: 120, windowMs: 60_000 },
  health: { limit: 600, windowMs: 60_000 },
  webhook: { limit: 300, windowMs: 60_000 },
};

/** Marks a handler (or controller) with the bucket that governs it. */
export const RateLimit = (bucket: RateLimitBucket) => SetMetadata(RATE_LIMIT_KEY, bucket);

export type RateLimitDecision = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSeconds: number;
  /** Which store produced the decision, so callers can assert on it. */
  store: 'local' | 'redis';
  /** True when a shared-store failure forced the local fallback policy. */
  degraded: boolean;
};

export type RateLimitFailurePolicy = 'fail-closed' | 'local-degrade';

const MAX_TRACKED_KEYS = 20_000;

/**
 * Atomic fixed-window increment. The first request of a window sets the expiry,
 * so a counter can never be created without a TTL and Redis cannot accumulate
 * permanent keys.
 */
const INCREMENT_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
if ttl < 0 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {current, ttl}
`;

type RedisLike = {
  connect(): Promise<unknown>;
  eval(script: string, numberOfKeys: number, key: string, windowMs: string): Promise<unknown>;
  quit(): Promise<unknown>;
  disconnect(): void;
  on(event: string, handler: (...args: unknown[]) => void): unknown;
  status: string;
};

@Injectable()
export class RateLimiter implements OnModuleDestroy {
  private readonly logger = new Logger('RateLimiter');
  private readonly windows = new Map<string, { count: number; resetAtMs: number }>();
  private readonly timer: NodeJS.Timeout;
  private client: RedisLike | null = null;
  private connecting: Promise<RedisLike | null> | null = null;
  private unavailable = false;

  constructor() {
    this.timer = setInterval(() => this.prune(), 60_000);
    this.timer.unref();
  }

  /** In-process decision. Kept synchronous: unit tests and single-process runs. */
  check(key: string, limit: number, windowMs: number, now: number = Date.now()): RateLimitDecision {
    const decision = this.checkLocal(key, limit, windowMs, now);
    return { ...decision, store: 'local', degraded: false };
  }

  private checkLocal(
    key: string,
    limit: number,
    windowMs: number,
    now: number,
  ): Omit<RateLimitDecision, 'store' | 'degraded'> {
    const existing = this.windows.get(key);
    const window = !existing || existing.resetAtMs <= now
      ? { count: 0, resetAtMs: now + windowMs }
      : existing;

    window.count += 1;
    this.windows.set(key, window);

    if (this.windows.size > MAX_TRACKED_KEYS) this.prune(now, Math.floor(MAX_TRACKED_KEYS / 2));

    const allowed = window.count <= limit;
    return {
      allowed,
      limit,
      remaining: Math.max(0, limit - window.count),
      resetAtMs: window.resetAtMs,
      retryAfterSeconds: Math.max(1, Math.ceil((window.resetAtMs - now) / 1000)),
    };
  }

  /**
   * Shared-budget decision. Uses Redis when REDIS_URL is configured, otherwise
   * the in-process window. Throws ServiceUnavailableException when the shared
   * store fails and the policy is `fail-closed`.
   */
  async reserve(
    key: string,
    limit: number,
    windowMs: number,
    options: {
      now?: number;
      failurePolicy?: RateLimitFailurePolicy;
      redisUrl?: string | null;
      keyPrefix?: string;
    } = {},
  ): Promise<RateLimitDecision> {
    const now = options.now ?? Date.now();
    const redisUrl = options.redisUrl === undefined ? process.env.REDIS_URL : options.redisUrl;
    if (!redisUrl || redisUrl.trim() === '') {
      const local = this.checkLocal(key, limit, windowMs, now);
      return { ...local, store: 'local', degraded: false };
    }

    const prefix = options.keyPrefix ?? process.env.POC_RATE_LIMIT_KEY_PREFIX ?? 'fynx:rl';
    const client = await this.connect(redisUrl);
    if (!client) {
      return this.handleStoreFailure(key, limit, windowMs, now, options.failurePolicy, 'connect');
    }

    try {
      const raw = (await client.eval(INCREMENT_SCRIPT, 1, `${prefix}:${key}`, String(windowMs))) as [
        number | string,
        number | string,
      ];
      const count = Number(raw[0]);
      const ttl = Math.max(1, Number(raw[1]));
      if (this.unavailable) {
        this.unavailable = false;
        this.logger.log('shared rate-limit store recovered');
      }
      return {
        allowed: count <= limit,
        limit,
        remaining: Math.max(0, limit - count),
        resetAtMs: now + ttl,
        retryAfterSeconds: Math.max(1, Math.ceil(ttl / 1000)),
        store: 'redis',
        degraded: false,
      };
    } catch (error) {
      this.markUnavailable(error);
      return this.handleStoreFailure(key, limit, windowMs, now, options.failurePolicy, 'command');
    }
  }

  private handleStoreFailure(
    key: string,
    limit: number,
    windowMs: number,
    now: number,
    failurePolicy: RateLimitFailurePolicy | undefined,
    phase: 'connect' | 'command',
  ): RateLimitDecision {
    const policy = resolveFailurePolicy(failurePolicy);
    if (policy === 'local-degrade') {
      const local = this.checkLocal(key, limit, windowMs, now);
      this.logger.warn(
        `shared rate-limit store ${phase} failed; degrading to process-local window for this request`,
      );
      return { ...local, store: 'local', degraded: true };
    }
    throw new ServiceUnavailableException({
      message: 'Rate limiting is temporarily unavailable',
      code: 'rate_limit_unavailable',
      retryAfterSeconds: 5,
    });
  }

  private markUnavailable(error: unknown): void {
    if (!this.unavailable) {
      this.unavailable = true;
      const code = (error as { code?: string }).code ?? 'unknown';
      this.logger.error(`shared rate-limit store unavailable (${code})`);
    }
  }

  private async connect(redisUrl: string): Promise<RedisLike | null> {
    if (this.client && this.client.status === 'ready') return this.client;
    if (this.connecting) return this.connecting;
    // A client left in a failed state must be discarded, otherwise a later call
    // would reuse a socket that can never become ready again.
    if (this.client) {
      try {
        this.client.disconnect();
      } catch {
        // already closed
      }
      this.client = null;
    }

    this.connecting = (async () => {
      try {
        // Lazy import so a process without REDIS_URL never loads the client.
        const { default: IORedis } = await import('ioredis');
        const client = new IORedis(redisUrl, {
          lazyConnect: true,
          connectTimeout: 1_000,
          commandTimeout: 1_000,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
          // Bounded reconnect: a restarted Redis is picked up without a process
          // restart, but a permanently dead endpoint stops retrying instead of
          // holding the event loop open forever.
          retryStrategy: (times: number) => (times > 3 ? null : Math.min(times * 200, 1_000)),
        }) as unknown as RedisLike;
        client.on('error', () => undefined);
        await client.connect();
        this.client = client;
        return client;
      } catch (error) {
        this.markUnavailable(error);
        if (this.client) {
          try {
            this.client.disconnect();
          } catch {
            // already closed
          }
          this.client = null;
        }
        return null;
      } finally {
        this.connecting = null;
      }
    })();

    return this.connecting;
  }

  /** Drops expired windows, then oldest windows until `targetSize` remains. */
  prune(now: number = Date.now(), targetSize?: number): void {
    for (const [key, window] of this.windows) {
      if (window.resetAtMs <= now) this.windows.delete(key);
    }
    if (targetSize === undefined || this.windows.size <= targetSize) return;
    const ordered = [...this.windows.entries()].sort((a, b) => a[1].resetAtMs - b[1].resetAtMs);
    for (const [key] of ordered.slice(0, this.windows.size - targetSize)) {
      this.windows.delete(key);
    }
  }

  size(): number {
    return this.windows.size;
  }

  /** Test/diagnostic hook: the configured store, without opening a connection. */
  storeKind(): 'local' | 'redis' {
    const url = process.env.REDIS_URL;
    return url && url.trim() !== '' ? 'redis' : 'local';
  }

  async onModuleDestroy(): Promise<void> {
    clearInterval(this.timer);
    const client = this.client;
    this.client = null;
    if (!client) return;
    try {
      await client.quit();
    } catch {
      client.disconnect();
    }
  }
}

export function resolveRateLimitPolicy(
  bucket: RateLimitBucket,
  env: NodeJS.ProcessEnv = process.env,
): BasePolicy {
  const base = RATE_LIMIT_POLICIES[bucket];
  const suffix = bucket.toUpperCase().replace(/-/g, '_');
  const overrideMax = env[`POC_RATE_LIMIT_${suffix}_MAX`];
  const overrideWindow = env[`POC_RATE_LIMIT_${suffix}_WINDOW_MS`];
  const parse = (raw: string | undefined, fallback: number): number => {
    if (raw === undefined || raw.trim() === '') return fallback;
    const parsed = Number(raw.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
  };
  return {
    limit: parse(overrideMax, base.limit),
    windowMs: parse(overrideWindow, base.windowMs),
  };
}

export function resolveFailurePolicy(
  override?: RateLimitFailurePolicy,
  env: NodeJS.ProcessEnv = process.env,
): RateLimitFailurePolicy {
  if (override) return override;
  const raw = env.POC_RATE_LIMIT_REDIS_FAILURE_POLICY?.trim();
  return raw === 'local-degrade' ? 'local-degrade' : 'fail-closed';
}

type MinimalRequest = {
  headers?: Record<string, unknown>;
  ip?: string;
  socket?: { remoteAddress?: string };
};

type MinimalResponse = {
  setHeader?(name: string, value: string): unknown;
};

export function principalKeyFor(request: MinimalRequest): string {
  const authorization = request.headers?.authorization;
  if (typeof authorization === 'string' && authorization.startsWith('Bearer ')) {
    const token = authorization.slice(7).trim();
    if (token.length > 0) {
      return `token:${createHash('sha256').update(token, 'utf8').digest('hex').slice(0, 32)}`;
    }
  }
  const address = request.ip ?? request.socket?.remoteAddress ?? 'unknown';
  return `ip:${address}`;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly limiter: RateLimiter,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const bucket =
      this.reflector.getAllAndOverride<RateLimitBucket | undefined>(RATE_LIMIT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'default';

    const request = context.switchToHttp().getRequest<MinimalRequest>();
    const response = context.switchToHttp().getResponse<MinimalResponse>();
    const policy = resolveRateLimitPolicy(bucket);

    const decision = await this.limiter.reserve(
      `${bucket}:${principalKeyFor(request)}`,
      policy.limit,
      policy.windowMs,
    );

    response.setHeader?.('RateLimit-Limit', String(decision.limit));
    response.setHeader?.('RateLimit-Remaining', String(decision.remaining));
    response.setHeader?.('RateLimit-Reset', String(Math.ceil(decision.resetAtMs / 1000)));
    response.setHeader?.('x-fynx-rate-limit-store', decision.store);
    if (decision.degraded) {
      response.setHeader?.('x-fynx-rate-limit-degraded', 'local');
    }

    if (!decision.allowed) {
      response.setHeader?.('Retry-After', String(decision.retryAfterSeconds));
      throw new HttpException(
        {
          message: 'Too many requests',
          code: 'too_many_requests',
          retryAfterSeconds: decision.retryAfterSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}

import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  OnModuleDestroy,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHash } from 'node:crypto';

/**
 * Fixed-window, per-principal rate limiting for the isolated POC.
 *
 * Keys are derived from a SHA-256 prefix of the bearer token (never the token
 * itself) or, for anonymous callers, the socket address. State lives in this
 * process only: a multi-instance deployment must move the counter to a shared
 * store (Redis) before production authorization. That limitation is recorded in
 * the backend readiness document rather than silently assumed away.
 */

export type RateLimitBucket =
  | 'default'
  | 'session-refresh'
  | 'messaging-send'
  | 'messaging-read'
  | 'marketplace-read'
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
};

const MAX_TRACKED_KEYS = 20_000;

@Injectable()
export class RateLimiter implements OnModuleDestroy {
  private readonly windows = new Map<string, { count: number; resetAtMs: number }>();
  private readonly timer: NodeJS.Timeout;

  constructor() {
    this.timer = setInterval(() => this.prune(), 60_000);
    this.timer.unref();
  }

  check(key: string, limit: number, windowMs: number, now: number = Date.now()): RateLimitDecision {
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

  onModuleDestroy(): void {
    clearInterval(this.timer);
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

  canActivate(context: ExecutionContext): boolean {
    const bucket =
      this.reflector.getAllAndOverride<RateLimitBucket | undefined>(RATE_LIMIT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'default';

    const request = context.switchToHttp().getRequest<MinimalRequest>();
    const response = context.switchToHttp().getResponse<MinimalResponse>();
    const policy = resolveRateLimitPolicy(bucket);
    const decision = this.limiter.check(`${bucket}:${principalKeyFor(request)}`, policy.limit, policy.windowMs);

    response.setHeader?.('RateLimit-Limit', String(decision.limit));
    response.setHeader?.('RateLimit-Remaining', String(decision.remaining));
    response.setHeader?.('RateLimit-Reset', String(Math.ceil(decision.resetAtMs / 1000)));

    if (!decision.allowed) {
      response.setHeader?.('Retry-After', String(decision.retryAfterSeconds));
      throw new HttpException(
        { message: 'Too many requests', code: 'too_many_requests' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}

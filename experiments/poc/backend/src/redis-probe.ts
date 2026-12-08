import type { DependencyHealth } from './postgres-pool.service';

export type RedisHealth = DependencyHealth & { status: 'up' | 'down' | 'not_configured' };

/**
 * Bounded Redis liveness probe for the readiness endpoint.
 *
 * The API process does not depend on Redis for request handling (the POC queue
 * lives in the worker and benchmark tooling), so an unconfigured Redis is
 * reported as `not_configured` rather than a failure. When it is configured the
 * probe fails fast: retries are disabled and the connection is closed
 * immediately, so a dead Redis cannot hang a readiness request.
 */
export async function probeRedis(timeoutMs = 1_500): Promise<RedisHealth> {
  const url = process.env.REDIS_URL;
  if (!url || url.trim() === '') {
    return { ok: true, latencyMs: 0, status: 'not_configured' };
  }

  const startedAt = Date.now();
  // Imported lazily so a process without Redis configured never loads the client.
  const { default: IORedis } = await import('ioredis');
  const client = new IORedis(url, {
    lazyConnect: true,
    connectTimeout: timeoutMs,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy: () => null,
  });

  try {
    await client.connect();
    await client.ping();
    return { ok: true, latencyMs: Date.now() - startedAt, status: 'up' };
  } catch (error) {
    const code = (error as { code?: string }).code;
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      status: 'down',
      errorCode: code ?? 'unavailable',
    };
  } finally {
    client.disconnect();
  }
}

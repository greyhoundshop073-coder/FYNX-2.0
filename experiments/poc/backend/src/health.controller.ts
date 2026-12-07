import { Controller, Get, Res } from '@nestjs/common';
import { PostgresPoolService } from './postgres-pool.service';
import { probeRedis } from './redis-probe';
import { RateLimit } from './rate-limit';
import { API_CONTRACT_HEADER, API_CONTRACT_VERSION } from './api-version';

type StatusSetter = { status(code: number): unknown; setHeader?(name: string, value: string): unknown };

/**
 * Liveness and readiness for the isolated POC.
 *
 * `/health` is a pure liveness check: it must stay cheap and independent of
 * PostgreSQL and Redis so a container probe does not amplify a database
 * incident. `/health/ready` reports each dependency and returns 503 when a
 * configured dependency is unreachable, which is what an operator or the mobile
 * workstream should poll before assuming the API is usable.
 *
 * Neither endpoint exposes connection strings, hostnames or error text from the
 * driver: only booleans, latencies and fixed status words.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly database: PostgresPoolService) {}

  @Get()
  @RateLimit('health')
  liveness() {
    return {
      status: 'ok',
      mode: 'isolated-poc',
      syntheticDataOnly: true,
      apiVersion: API_CONTRACT_VERSION,
    };
  }

  @Get('ready')
  @RateLimit('health')
  async readiness(@Res({ passthrough: true }) response: StatusSetter) {
    const [database, redis] = await Promise.all([this.database.healthCheck(), probeRedis()]);
    const ready = database.ok && redis.ok;

    response.status(ready ? 200 : 503);
    if (response.setHeader) response.setHeader(API_CONTRACT_HEADER, API_CONTRACT_VERSION);

    return {
      status: ready ? 'ready' : 'unavailable',
      mode: 'isolated-poc',
      syntheticDataOnly: true,
      apiVersion: API_CONTRACT_VERSION,
      dependencies: {
        database: { status: database.ok ? 'up' : 'down', latencyMs: database.latencyMs },
        redis: { status: redis.status, latencyMs: redis.latencyMs },
      },
      pool: this.database.counters(),
    };
  }
}

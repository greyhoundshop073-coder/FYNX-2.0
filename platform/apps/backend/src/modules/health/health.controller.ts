import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from '../../platform/database/database.service';
import { EnvService } from '../../platform/env';
import { DomainError } from '../../platform/errors/domain-error';
import { PublicRoute } from '../../platform/http/public-route.decorator';

export interface LivenessResponse {
  status: 'ok';
  service: string;
  uptimeSeconds: number;
}

export interface ReadinessResponse {
  status: 'ready';
  checks: {
    database: {
      ok: boolean;
      latencyMs: number;
      serverVersion?: string;
    };
  };
}

@PublicRoute()
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(
    private readonly database: DatabaseService,
    private readonly envService: EnvService,
  ) {}

  /** Liveness must not depend on PostgreSQL: a database outage is not a reason to restart the process. */
  @Get()
  liveness(): LivenessResponse {
    return {
      status: 'ok',
      service: this.envService.env.serviceName,
      uptimeSeconds: Math.round(process.uptime()),
    };
  }

  /** Readiness does depend on PostgreSQL, because every write path needs it. */
  @Get('ready')
  async readiness(): Promise<ReadinessResponse> {
    const database = await this.database.healthCheck();
    if (!database.ok) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'PostgreSQL is not reachable', {
        database,
      });
    }
    return {
      status: 'ready',
      checks: {
        database: {
          ok: database.ok,
          latencyMs: database.latencyMs,
          ...(database.serverVersion ? { serverVersion: database.serverVersion } : {}),
        },
      },
    };
  }
}

import { Controller, Get } from '@nestjs/common';
import { API_CONTRACT_VERSION } from './api-version';
import { RateLimit } from './rate-limit';

/**
 * Root service document.
 *
 * The isolated POC exposes only API routes, so the deployment base URL had no
 * route at all and answered 404, which is indistinguishable from a broken
 * container for probes and for the mobile workstream. This handler answers `/`
 * with a fixed service descriptor: no configuration, connection strings,
 * hostnames, counters or error text, so it cannot leak environment detail.
 */
@Controller()
export class RootController {
  @Get()
  @RateLimit('health')
  service() {
    return {
      service: 'fynx-phase0-backend-poc',
      status: 'ok',
      mode: 'isolated-poc',
      syntheticDataOnly: true,
      apiVersion: API_CONTRACT_VERSION,
      endpoints: {
        liveness: '/health',
        readiness: '/health/ready',
        api: '/poc',
      },
    };
  }
}

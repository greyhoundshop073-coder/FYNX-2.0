import { Controller, Get, Headers, Res } from '@nestjs/common';
import { PublicRoute } from '../../platform/http/public-route.decorator';
import { timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { EnvService } from '../../platform/env';
import { DomainError } from '../../platform/errors/domain-error';
import { HttpMetricsService } from '../../platform/observability/http-metrics.service';

/** Internal scrape endpoint. It is disabled unless a strong bearer token is configured. */
@PublicRoute()
@Controller({ path: 'internal/metrics', version: '1' })
export class MetricsController {
  constructor(
    private readonly envService: EnvService,
    private readonly metrics: HttpMetricsService,
  ) {}

  @Get()
  scrape(@Headers('authorization') authorization: string | undefined, @Res() response: Response): void {
    const expectedToken = this.envService.env.metricsToken;
    if (expectedToken === null) {
      throw new DomainError('NOT_FOUND', 'Metrics endpoint is not enabled.');
    }

    const suppliedToken = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
    const expected = Buffer.from(expectedToken, 'utf8');
    const supplied = Buffer.from(suppliedToken, 'utf8');
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
      throw new DomainError('UNAUTHENTICATED', 'Metrics endpoint requires valid credentials.');
    }

    response
      .status(200)
      .set('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
      .send(this.metrics.renderPrometheus());
  }
}

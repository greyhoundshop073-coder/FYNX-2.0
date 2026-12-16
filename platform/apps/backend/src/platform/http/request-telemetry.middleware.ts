import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { currentRequestId, currentTraceId } from './request-context';
import type { HttpMetricsService } from '../observability/http-metrics.service';

/**
 * Emits one bounded, structured completion event per HTTP request.
 * Deliberately excludes URL/query strings, headers, bodies, cookies, IPs and
 * user identifiers. Route templates are used instead of concrete paths.
 */
export function requestTelemetryMiddleware(
  logger: Pick<Logger, 'log'> = new Logger('HttpRequest'),
  metrics?: HttpMetricsService,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = Date.now();
    const requestId = currentRequestId();
    res.once('finish', () => {
      const routePath = req.route?.path;
      const route =
        typeof routePath === 'string'
          ? `${req.baseUrl}${routePath}`.slice(0, 200)
          : 'unmatched';
      const durationMs = Math.max(0, Date.now() - startedAt);
      metrics?.recordHttpRequest(req.method, route, res.statusCode, durationMs);
      logger.log(
        JSON.stringify({
          event: 'http.request.completed',
          requestId,
          ...(currentTraceId() ? { traceId: currentTraceId() } : {}),
          method: req.method,
          route,
          statusCode: res.statusCode,
          durationMs,
        }),
      );
    });
    next();
  };
}

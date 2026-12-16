import { VersioningType, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { DomainError } from './platform/errors/domain-error';
import { AppModule } from './app.module';
import { EnvService } from './platform/env';
import {
  ErrorEnvelopeFilter,
  ResponseEnvelopeInterceptor,
} from './platform/http/response.envelope';
import { requestContextMiddleware } from './platform/http/request-context.middleware';
import { requestTelemetryMiddleware } from './platform/http/request-telemetry.middleware';
import { HttpMetricsService } from './platform/observability/http-metrics.service';
import { apiSecurityHeadersMiddleware, createCorsOptions, MAX_REQUEST_BODY_BYTES, requestSizeLimitMiddleware } from './platform/http/api-security.middleware';

/**
 * Builds the HTTP application without binding a port, so tests and the process
 * entry point share exactly one configuration path.
 */
export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { abortOnError: true, bodyParser: false });
  const env = app.get(EnvService).env;

  // Explicit, bounded proxy trust. The default of 0 ignores X-Forwarded-*
  // headers completely; only a configured hop count enables Express proxy trust.
  if (env.trustProxyHops > 0) {
    app.set('trust proxy', env.trustProxyHops);
  }

  // Body parsers enforce the same JSON size ceiling as the header guard, so a
  // chunked or compressed request cannot bypass it.
  app.use(requestSizeLimitMiddleware);
  app.use(expressJson({ limit: MAX_REQUEST_BODY_BYTES }));
  app.use(expressUrlencoded({ extended: false, limit: MAX_REQUEST_BODY_BYTES }));
  app.use((error: unknown, _request: Request, response: Response, next: NextFunction) => {
    const status = typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : undefined;
    if (status === 413) {
      response.status(413).json({
        error: { code: 'PAYLOAD_TOO_LARGE', message: `Request body must not exceed ${MAX_REQUEST_BODY_BYTES} bytes.`, requestId: currentRequestId() },
      });
      return;
    }
    if (status === 400) {
      response.status(400).json({
        error: new DomainError('VALIDATION_FAILED', 'Request body is not valid JSON.').code === 'VALIDATION_FAILED' ? 'Request body is not valid JSON.' : 'Invalid request body.',
        requestId: currentRequestId(),
      });
      return;
    }
    next(error);
  });

  app.setGlobalPrefix(env.apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: env.apiDefaultVersion,
  });

  // Apply cache/security headers and exact-origin CORS before route handling.
  // Forwarded IP/protocol headers remain untrusted until the Railway boundary is verified.
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.use(apiSecurityHeadersMiddleware);
  app.enableCors(createCorsOptions());

  app.use(requestContextMiddleware);
  app.use(requestTelemetryMiddleware(undefined, app.get(HttpMetricsService)));
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
  app.useGlobalFilters(new ErrorEnvelopeFilter());
  app.enableShutdownHooks();

  return app;
}

/** Binds to 0.0.0.0: never localhost-only, which breaks container routing. */
export async function startHttpServer(app: INestApplication): Promise<string> {
  const env = app.get(EnvService).env;
  await app.listen(env.port, '0.0.0.0');
  return `http://0.0.0.0:${env.port}/${env.apiPrefix}/v${env.apiDefaultVersion}`;
}

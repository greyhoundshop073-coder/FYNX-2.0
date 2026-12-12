import { VersioningType, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EnvService } from './platform/env';
import {
  ErrorEnvelopeFilter,
  ResponseEnvelopeInterceptor,
} from './platform/http/response.envelope';
import { requestContextMiddleware } from './platform/http/request-context.middleware';
import { requestTelemetryMiddleware } from './platform/http/request-telemetry.middleware';
import { HttpMetricsService } from './platform/observability/http-metrics.service';

/**
 * Builds the HTTP application without binding a port, so tests and the process
 * entry point share exactly one configuration path.
 */
export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { abortOnError: true });
  const env = app.get(EnvService).env;

  app.setGlobalPrefix(env.apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: env.apiDefaultVersion,
  });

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

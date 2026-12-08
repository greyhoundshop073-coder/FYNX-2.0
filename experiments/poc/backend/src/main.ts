import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { describeConfig, loadConfig } from './config';
import { requestIdFor } from './http/api-errors';
import { applyCors } from './http/cors';

async function bootstrap() {
  // Fail fast on unsafe or malformed configuration before the listener starts.
  // This also validates the bind address and the CORS allowlist, so a typo
  // cannot silently widen the POC's network exposure.
  const config = loadConfig();

  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.enableShutdownHooks();

  // Correlate every request with its error envelope and server-side log line.
  // The header is echoed so a mobile client can quote it in a bug report.
  app.use((request: any, response: any, next: any) => {
    const requestId = requestIdFor(request.headers);
    request.requestId = requestId;
    response.setHeader('x-request-id', requestId);
    next();
  });

  // The POC binds to loopback by default: it is a local validation harness, not
  // a public service. POC_BIND_HOST beyond loopback needs the explicit
  // POC_ALLOW_REMOTE_BIND acknowledgement for authorized device testing.
  applyCors(app, config.network.corsOrigins);
  await app.listen(config.network.port, config.network.host);

  // Safe summary: booleans and numbers only, never connection strings or secrets.
  process.stdout.write(
    `FYNX isolated POC backend listening on ${config.network.host}:${config.network.port} config=${JSON.stringify(describeConfig(config))}\n`,
  );
}

void bootstrap().catch((error: unknown) => {
  process.stderr.write(
    `FYNX POC backend refused to start: ${error instanceof Error ? error.message : 'unknown configuration error'}\n`,
  );
  process.exitCode = 1;
});

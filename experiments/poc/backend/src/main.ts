import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { describeConfig, loadConfig } from './config';
import { requestIdFor } from './http/api-errors';

async function bootstrap() {
  // Fail fast on unsafe or malformed configuration before the listener starts.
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
  // a public service. POC_BIND_HOST exists only for container-internal runs.
  const host = process.env.POC_BIND_HOST ?? '127.0.0.1';
  const port = Number(process.env.PORT ?? 4100);
  await app.listen(port, host);

  // Safe summary: booleans and numbers only, never connection strings or secrets.
  process.stdout.write(
    `FYNX isolated POC backend listening on ${host}:${port} config=${JSON.stringify(describeConfig(config))}\n`,
  );
}

void bootstrap().catch((error: unknown) => {
  process.stderr.write(
    `FYNX POC backend refused to start: ${error instanceof Error ? error.message : 'unknown configuration error'}\n`,
  );
  process.exitCode = 1;
});

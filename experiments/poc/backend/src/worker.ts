import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { OutboxDispatcher } from './outbox-dispatcher.service';
import { runOutboxWorkerLoop } from './worker-loop';
import { createShutdownController } from './worker-shutdown';
import { boundedEnvInt } from './config';

async function main() {
  if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
    throw new Error('Refusing to start POC worker unless POC_MODE=true and DATABASE_URL are set');
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  const dispatcher = app.get(OutboxDispatcher);
  const shutdownDeadlineMs = boundedEnvInt(
    process.env,
    'POC_WORKER_SHUTDOWN_DEADLINE_MS',
    20_000,
    1_000,
    120_000,
  );
  let stopping = false;

  // Two-phase shutdown: the first signal asks the loop to stop claiming and
  // drain the in-flight event. A second signal (or the deadline) forces exit so
  // an orchestrator's SIGKILL never arrives first and leaves a lease to expire
  // instead of being released deliberately.
  const shutdown = createShutdownController({
    deadlineMs: shutdownDeadlineMs,
    log: (line) => process.stdout.write(`outbox worker ${line}\n`),
    onForceExit: (reason) => {
      process.stderr.write(`outbox worker forced exit reason=${reason}\n`);
      process.exit(1);
    },
  });
  process.once('SIGINT', () => {
    shutdown.requestStop('SIGINT');
    stopping = shutdown.isStopping();
  });
  process.once('SIGTERM', () => {
    shutdown.requestStop('SIGTERM');
    stopping = shutdown.isStopping();
  });

  process.stdout.write('FYNX isolated POC outbox worker started; delivery target is the idempotent PostgreSQL POC inbox.\n');
  try {
    // A transient database failure must not terminate the worker: the loop
    // backs off and retries until a shutdown signal is received, and it drains
    // the in-flight batch before returning.
    const stats = await runOutboxWorkerLoop({
      dispatch: () => dispatcher.dispatchToPocInbox({ limit: 25, leaseSeconds: 30 }),
      shouldStop: () => stopping,
      onResult: (result) => {
        if (result.claimed > 0) {
          process.stdout.write(`outbox batch: claimed=${result.claimed}\n`);
        }
      },
      onFailure: (code, consecutiveFailures) => {
        // Fixed code only; driver text is never written to stdout/stderr.
        process.stderr.write(`outbox dispatch failure code=${code} consecutive=${consecutiveFailures}\n`);
      },
    });
    process.stdout.write(
      `FYNX POC outbox worker drained: batches=${stats.dispatchedBatches} failures=${stats.failures} maxConsecutiveFailures=${stats.maxConsecutiveFailures}\n`,
    );
  } finally {
    await app.close();
  }
}

void main().catch((error) => {
  process.stderr.write(`FYNX POC worker stopped: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

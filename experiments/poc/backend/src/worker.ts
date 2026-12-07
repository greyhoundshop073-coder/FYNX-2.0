import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { OutboxDispatcher } from './outbox-dispatcher.service';
import { runOutboxWorkerLoop } from './worker-loop';

async function main() {
  if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
    throw new Error('Refusing to start POC worker unless POC_MODE=true and DATABASE_URL are set');
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  const dispatcher = app.get(OutboxDispatcher);
  let stopping = false;
  const stop = () => { stopping = true; };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);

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

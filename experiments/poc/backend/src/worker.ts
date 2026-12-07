import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { OutboxDispatcher } from './outbox-dispatcher.service';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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
    while (!stopping) {
      const result = await dispatcher.dispatchToPocInbox({ limit: 25, leaseSeconds: 30 });
      if (result.claimed > 0) {
        process.stdout.write(`outbox batch: claimed=${result.claimed} delivered=${result.delivered} failed=${result.failed} deadLettered=${result.deadLettered} lostLease=${result.lostLease}\n`);
      }
      if (result.claimed === 0) await pause(500);
    }
  } finally {
    await app.close();
  }
}

void main().catch((error) => {
  process.stderr.write(`FYNX POC worker stopped: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

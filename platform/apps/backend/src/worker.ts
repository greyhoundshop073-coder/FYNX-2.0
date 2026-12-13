import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EnvService } from './platform/env';
import { OutboxDispatcher } from './platform/outbox/outbox.dispatcher';
import { buildHandlers } from './platform/outbox/handlers';
import { OutboxService } from './platform/outbox/outbox.service';
import { NotificationRecordsService } from './modules/notifications/notification-records.service';
import { MediaService } from './modules/media/media.service';
import { MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC, NOTIFICATION_RECORD_REQUESTED_TOPIC } from './platform/events/platform-events';

/**
 * Background worker process. It shares the same composition root as the API but
 * binds no port, so the API and worker scale independently without duplicating
 * infrastructure.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  const env = app.get(EnvService).env;
  const outbox = app.get(OutboxService);
  const notificationRecords = app.get(NotificationRecordsService);
  const media = app.get(MediaService);

  const controller = new AbortController();
  const shutdown = (signal: string): void => {
    console.log(`Received ${signal}; draining the current batch before exit.`);
    controller.abort();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  const dispatcher = new OutboxDispatcher({
    outbox,
    handlers: buildHandlers(app, {}, {
      [NOTIFICATION_RECORD_REQUESTED_TOPIC]: (event) => notificationRecords.consumeOutboxEvent(event),
      [MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC]: (event) => media.consumeInspectionEvent(event),
    }),
    workerId: `${env.workerId}-${randomUUID()}`,
    batchSize: env.outboxBatchSize,
    maxAttempts: env.outboxMaxAttempts,
    lockSeconds: env.outboxLockSeconds,
    pollMs: env.outboxPollMs,
  });

  await dispatcher.start(controller.signal);
  await app.close();
}

bootstrap().catch((error: unknown) => {
  const exceptionType = error instanceof Error ? error.constructor.name : 'UnknownError';
  console.error(`Fatal worker error (${exceptionType})`);
  process.exit(1);
});

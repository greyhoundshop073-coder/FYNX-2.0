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
import { AccountDeletionService } from './modules/identity/account-deletion.service';
import { ProfilesService } from './modules/profiles/profiles.service';
import { ContentService } from './modules/content/content.service';
import { MessagingService } from './modules/messaging/messaging.service';
import {
  IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC,
  MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC,
  NOTIFICATION_RECORD_REQUESTED_TOPIC,
} from './platform/events/platform-events';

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
  const accountDeletion = app.get(AccountDeletionService);
  const profiles = app.get(ProfilesService);
  const content = app.get(ContentService);
  const messaging = app.get(MessagingService);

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
      [IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC]: async (event) => {
        await media.consumeAccountDeletionEvent(event);
        await notificationRecords.consumeAccountDeletionEvent(event);
        await profiles.consumeAccountDeletionEvent(event);
        await content.consumeAccountDeletionEvent(event);
        await messaging.consumeAccountDeletionEvent(event);
      },
    }),
    workerId: `${env.workerId}-${randomUUID()}`,
    batchSize: env.outboxBatchSize,
    maxAttempts: env.outboxMaxAttempts,
    lockSeconds: env.outboxLockSeconds,
    pollMs: env.outboxPollMs,
  });

  const deletionTimer = setInterval(() => {
    accountDeletion.executeDueDeletions().catch(() => {
      console.error('Scheduled account deletion sweep failed; will retry on the next interval.');
    });
  }, 60_000);
  deletionTimer.unref();

  await dispatcher.start(controller.signal);
  clearInterval(deletionTimer);
  await app.close();
}

bootstrap().catch((error: unknown) => {
  const exceptionType = error instanceof Error ? error.constructor.name : 'UnknownError';
  console.error(`Fatal worker error (${exceptionType})`);
  process.exit(1);
});

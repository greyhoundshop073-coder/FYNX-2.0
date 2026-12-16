import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { OutboxModule } from './outbox/outbox.module';
import { UnitOfWork } from './database/unit-of-work';
import { HttpMetricsService } from './observability/http-metrics.service';
import { AlertNotifier, LoggingAlertSink } from './observability/alerting';
import { FeatureFlagsService } from './feature-flags/feature-flags.service';
import { NotificationsService } from './notifications/notifications.service';
import { DisabledNotificationProvider, NOTIFICATION_PROVIDER } from './notifications/notification-provider';

/**
 * The single import a domain module needs. It exposes the write path (UnitOfWork)
 * and the shared read/health services without exposing transaction primitives.
 */
@Module({
  imports: [DatabaseModule, OutboxModule],
  providers: [
    UnitOfWork,
    HttpMetricsService,
    AlertNotifier,
    { provide: LoggingAlertSink, useClass: LoggingAlertSink },
    FeatureFlagsService,
    NotificationsService,
    { provide: NOTIFICATION_PROVIDER, useClass: DisabledNotificationProvider },
  ],
  exports: [DatabaseModule, OutboxModule, UnitOfWork, HttpMetricsService, AlertNotifier, FeatureFlagsService, NotificationsService],
})
export class PlatformModule {}

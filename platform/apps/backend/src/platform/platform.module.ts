import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { OutboxModule } from './outbox/outbox.module';
import { UnitOfWork } from './database/unit-of-work';
import { HttpMetricsService } from './observability/http-metrics.service';

/**
 * The single import a domain module needs. It exposes the write path (UnitOfWork)
 * and the shared read/health services without exposing transaction primitives.
 */
@Module({
  imports: [DatabaseModule, OutboxModule],
  providers: [UnitOfWork, HttpMetricsService],
  exports: [DatabaseModule, OutboxModule, UnitOfWork, HttpMetricsService],
})
export class PlatformModule {}

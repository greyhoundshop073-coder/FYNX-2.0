import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { OutboxModule } from '../outbox/outbox.module';
import { UnitOfWork } from '../database/unit-of-work';

/**
 * The single import a domain module needs. It exposes the write path (UnitOfWork)
 * and the shared read/health services without exposing transaction primitives.
 */
@Module({
  imports: [DatabaseModule, OutboxModule],
  providers: [UnitOfWork],
  exports: [DatabaseModule, OutboxModule, UnitOfWork],
})
export class PlatformModule {}

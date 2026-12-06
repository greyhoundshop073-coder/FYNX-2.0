import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MessagingController } from './messaging.controller';
import { SessionController } from './session.controller';
import { MessagingService } from './messaging.service';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

@Module({
  controllers: [HealthController, SessionController, MessagingController],
  providers: [SessionService, PostgresPoolService, MessagingService],
})
export class AppModule {}

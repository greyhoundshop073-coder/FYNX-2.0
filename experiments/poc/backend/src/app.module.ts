import { Module } from '@nestjs/common';
import { ActingIdentityController } from './acting-identity.controller';
import { MarketplaceController } from './marketplace.controller';
import { ActingIdentityService } from './acting-identity.service';
import { MarketplaceService } from './marketplace.service';
import { HealthController } from './health.controller';
import { MessagingController } from './messaging.controller';
import { SessionController } from './session.controller';
import { PrivateResourceAccessController } from './private-resource-access.controller';
import { MessagingService } from './messaging.service';
import { OutboxDispatcher } from './outbox-dispatcher.service';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';
import { PrivateResourceAccessService } from './private-resource-access.service';

@Module({
  controllers: [
    HealthController,
    SessionController,
    PrivateResourceAccessController,
    MessagingController,
    ActingIdentityController,
    MarketplaceController,
  ],
  providers: [
    SessionService,
    PostgresPoolService,
    PrivateResourceAccessService,
    MessagingService,
    OutboxDispatcher,
    ActingIdentityService,
    MarketplaceService,
  ],
})
export class AppModule {}

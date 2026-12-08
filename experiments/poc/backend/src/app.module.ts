import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ActingIdentityController } from './acting-identity.controller';
import { MarketplaceController } from './marketplace.controller';
import { PaymentWebhookController } from './payment-webhook.controller';
import { ProfileController } from './profile.controller';
import { ActingIdentityService } from './acting-identity.service';
import { MarketplaceService } from './marketplace.service';
import { PaymentWebhookService } from './payment-webhook.service';
import { ProfileService } from './profile.service';
import { HealthController } from './health.controller';
import { RootController } from './root.controller';
import { MessagingController } from './messaging.controller';
import { SessionController } from './session.controller';
import { PrivateResourceAccessController } from './private-resource-access.controller';
import { MessagingService } from './messaging.service';
import { OutboxDispatcher } from './outbox-dispatcher.service';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';
import { PrivateResourceAccessService } from './private-resource-access.service';
import { RateLimitGuard, RateLimiter } from './rate-limit';
import { ApiExceptionFilter } from './http/api-errors';
import { RequestIdInterceptor } from './http/request-id.interceptor';

@Module({
  controllers: [
    RootController,
    HealthController,
    SessionController,
    PrivateResourceAccessController,
    MessagingController,
    ActingIdentityController,
    MarketplaceController,
    PaymentWebhookController,
    ProfileController,
    SocialController,
  ],
  providers: [
    SessionService,
    PostgresPoolService,
    PrivateResourceAccessService,
    MessagingService,
    OutboxDispatcher,
    ActingIdentityService,
    MarketplaceService,
    PaymentWebhookService,
    ProfileService,
    SocialService,
    RateLimiter,
    // Every route is rate limited by default; sensitive handlers tighten the
    // bucket with @RateLimit(...). The error filter guarantees one envelope for
    // all failures, including 429 and unexpected exceptions.
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PlatformModule } from '../../platform/platform.module';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { SessionAuthGuard } from './session-auth.guard';
import { IdentityLoginAttemptLimiter } from './identity-login-attempt-limiter';
import { IdentityRegistrationAttemptLimiter } from './identity-registration-attempt-limiter';
import { IdentityActionRateLimiter } from './identity-action-rate-limiter';
import { DisabledIdentityEmailDelivery, IDENTITY_EMAIL_DELIVERY } from './identity-email-delivery';
import { AccountDeletionController } from './account-deletion.controller';
import { AccountDeletionService } from './account-deletion.service';

@Module({
  imports: [PlatformModule],
  controllers: [IdentityController, AccountDeletionController],
  providers: [
    IdentityService,
    AccountDeletionService,
    IdentityLoginAttemptLimiter,
    IdentityRegistrationAttemptLimiter,
    IdentityActionRateLimiter,
    { provide: IDENTITY_EMAIL_DELIVERY, useClass: DisabledIdentityEmailDelivery },
    { provide: APP_GUARD, useClass: SessionAuthGuard },
  ],
  exports: [IdentityService, AccountDeletionService],
})
export class IdentityModule {}

import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { SessionAuthGuard } from './session-auth.guard';
import { IdentityLoginAttemptLimiter } from './identity-login-attempt-limiter';

@Module({
  imports: [PlatformModule],
  controllers: [IdentityController],
  providers: [IdentityService, SessionAuthGuard, IdentityLoginAttemptLimiter],
  exports: [IdentityService, SessionAuthGuard],
})
export class IdentityModule {}

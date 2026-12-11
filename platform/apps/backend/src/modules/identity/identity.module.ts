import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { SessionAuthGuard } from './session-auth.guard';

@Module({
  imports: [PlatformModule],
  controllers: [IdentityController],
  providers: [IdentityService, SessionAuthGuard],
  exports: [IdentityService, SessionAuthGuard],
})
export class IdentityModule {}

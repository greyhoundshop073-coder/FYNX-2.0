import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PlatformModule } from '../../platform/platform.module';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { SessionAuthGuard } from './session-auth.guard';

@Module({
  imports: [PlatformModule],
  controllers: [IdentityController],
  providers: [
    IdentityService,
    { provide: APP_GUARD, useClass: SessionAuthGuard },
  ],
  exports: [IdentityService],
})
export class IdentityModule {}

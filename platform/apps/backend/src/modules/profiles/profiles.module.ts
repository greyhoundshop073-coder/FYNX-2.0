import { Global, Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { SOCIAL_ACCESS } from '../../platform/contracts/social-access';
import { ProfilesController } from './profiles.controller';
import { ProfilesService } from './profiles.service';

@Global()
@Module({
  imports: [PlatformModule],
  controllers: [ProfilesController],
  providers: [ProfilesService, { provide: SOCIAL_ACCESS, useExisting: ProfilesService }],
  exports: [ProfilesService, SOCIAL_ACCESS],
})
export class ProfilesModule {}

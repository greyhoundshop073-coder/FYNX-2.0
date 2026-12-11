import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { SystemController } from './system.controller';

/**
 * A domain module imports the platform and nothing else. It never imports
 * another domain module; cross-module reads go through a published service.
 */
@Module({
  imports: [PlatformModule],
  controllers: [SystemController],
})
export class SystemModule {}

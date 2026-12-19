import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';

@Module({
  imports: [PlatformModule],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}

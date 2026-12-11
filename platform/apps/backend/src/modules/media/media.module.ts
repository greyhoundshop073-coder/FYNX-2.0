import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { MEDIA_STORAGE_PROVIDER } from './media-storage.provider';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';

@Module({
  imports: [PlatformModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    // Fail closed until P2-000 confirms one suitable existing object store.
    { provide: MEDIA_STORAGE_PROVIDER, useValue: null },
  ],
  exports: [MediaService],
})
export class MediaModule {}

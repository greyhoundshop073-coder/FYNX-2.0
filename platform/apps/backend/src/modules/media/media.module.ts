import { Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { MEDIA_STORAGE_PROVIDER } from './media-storage.provider';
import { MEDIA_CONTENT_INSPECTOR } from './media-content-inspector';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaLifecycleService } from './media-lifecycle.service';

@Module({
  imports: [PlatformModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaLifecycleService,
    // Fail closed until P2-000 confirms one suitable existing object store.
    { provide: MEDIA_STORAGE_PROVIDER, useValue: null },
    // No uploads are accepted until the Project Owner verifies an existing
    // object store and an approved private-byte inspection implementation.
    { provide: MEDIA_CONTENT_INSPECTOR, useValue: null },
  ],
  exports: [MediaService, MediaLifecycleService],
})
export class MediaModule {}

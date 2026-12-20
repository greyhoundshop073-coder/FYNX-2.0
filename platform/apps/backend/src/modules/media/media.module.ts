import { Global, Module } from '@nestjs/common';
import { PlatformModule } from '../../platform/platform.module';
import { MEDIA_READINESS } from '../../platform/contracts/media-readiness';
import { MEDIA_STORAGE_PROVIDER } from './media-storage.provider';
import { MEDIA_CONTENT_INSPECTOR } from './media-content-inspector';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaLifecycleService } from './media-lifecycle.service';
import { createR2StorageProviderFromEnv } from './cloudflare-r2-storage.provider';
import { createClamAvInspectorFromEnv } from './clamav-media-content-inspector';

@Global()
@Module({
  imports: [PlatformModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    MediaLifecycleService,
    {
      provide: MEDIA_STORAGE_PROVIDER,
      useFactory: () => createR2StorageProviderFromEnv(),
    },
    // No configured scanner means uploads remain fail-closed.
    { provide: MEDIA_CONTENT_INSPECTOR, useFactory: () => createClamAvInspectorFromEnv() },
    { provide: MEDIA_READINESS, useExisting: MediaService },
  ],
  exports: [MediaService, MediaLifecycleService, MEDIA_READINESS],
})
export class MediaModule {}

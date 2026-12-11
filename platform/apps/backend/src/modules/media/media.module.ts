import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { PlatformModule } from '../../platform/platform.module';
import { MEDIA_STORAGE_PROVIDER } from './media-storage.provider';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
@Module({
 imports:[IdentityModule,PlatformModule],
 controllers:[MediaController],
 providers:[MediaService,{provide:MEDIA_STORAGE_PROVIDER,useValue:null}],
 exports:[MediaService],
})
export class MediaModule {}

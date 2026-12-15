import { Body, Controller, Delete, Get, Param, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { MediaService } from './media.service';
@Controller({path:'media',version:'1'})
export class MediaController {
 constructor(private readonly media:MediaService){}
 @Post('upload-intents')
 createUploadIntent(@Req() req:AuthenticatedRequest,@Body() body:Record<string,unknown>){
  return this.media.createUploadIntent(req.identity!.id,{purpose:body?.purpose,contentType:body?.contentType,sizeBytes:body?.sizeBytes,checksumSha256:body?.checksumSha256});
 }
 @Post(':id/complete')
 completeUploadIntent(@Req() req:AuthenticatedRequest,@Param('id') id:string){return this.media.completeUploadIntent(req.identity!.id,id);}
 @Get(':id/download')
 createDownloadGrant(@Req() req:AuthenticatedRequest,@Param('id') id:string){return this.media.createDownloadGrant(req.identity!.id,id);}
 @Delete(':id')
 deleteAsset(@Req() req:AuthenticatedRequest,@Param('id') id:string){return this.media.deleteAsset(req.identity!.id,id);}
}

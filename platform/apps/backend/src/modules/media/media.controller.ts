import { Body, Controller, Delete, Get, Param, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { RequireRole } from '../../platform/http/roles.decorator';
import { MediaLifecycleService } from './media-lifecycle.service';
import { MediaService } from './media.service';
@Controller({path:'media',version:'1'})
export class MediaController {
 constructor(private readonly media:MediaService,private readonly lifecycle:MediaLifecycleService){}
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
 @Post(':id/cancel')
 cancelUploadIntent(@Req() req:AuthenticatedRequest,@Param('id') id:string){return this.lifecycle.cancelUpload(req.identity!.id,id);}
 @RequireRole('admin')
 @Post('maintenance/run')
 runMaintenance(@Body() body:Record<string,unknown>|undefined){const limit=typeof body?.limit==='number'?body.limit:50;return this.lifecycle.runMaintenance(limit);}
}

import { Body, Controller, Delete, Get, HttpCode, Param, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { NotificationDeviceTokensService } from './notification-device-tokens.service';

@Controller({ path: 'notifications/device-tokens', version: '1' })
export class NotificationDeviceTokensController {
  constructor(private readonly deviceTokens: NotificationDeviceTokensService) {}

  @Post()
  register(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.deviceTokens.register(req.identity!.id, body);
  }

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.deviceTokens.list(req.identity!.id);
  }

  @Delete(':id')
  @HttpCode(200)
  revoke(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.deviceTokens.revoke(req.identity!.id, id);
  }

  @Delete()
  @HttpCode(200)
  revokeAll(@Req() req: AuthenticatedRequest) {
    return this.deviceTokens.revokeAll(req.identity!.id);
  }
}

import { Body, Controller, Get, Header, Patch, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { NotificationPreferencesService } from './notification-preferences.service';
import { parseNotificationPreferencesPatch } from './notification-preferences.policy';
@Controller({ path: 'notification-preferences', version: '1' })
export class NotificationPreferencesController {
  constructor(private readonly preferences: NotificationPreferencesService) {}
  @Header('Cache-Control', 'no-store')
  @Get()
  get(@Req() request: AuthenticatedRequest) { return this.preferences.getForUser(request.identity!.id); }
  @Header('Cache-Control', 'no-store')
  @Patch()
  update(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    return this.preferences.updateForUser(request.identity!.id, parseNotificationPreferencesPatch(body));
  }
}

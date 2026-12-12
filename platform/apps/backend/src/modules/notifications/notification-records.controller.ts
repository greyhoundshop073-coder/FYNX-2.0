import { Body, Controller, Get, Header, HttpCode, Post, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { NotificationRecordsService } from './notification-records.service';
import { parseNotificationReadIds } from './notification-records.policy';

@Controller({ path: 'notifications', version: '1' })
export class NotificationRecordsController {
  constructor(private readonly records: NotificationRecordsService) {}

  @Header('Cache-Control', 'no-store')
  @Get()
  list(@Req() request: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    return this.records.listForUser(request.identity!.id, query);
  }

  @Header('Cache-Control', 'no-store')
  @Post('read')
  @HttpCode(204)
  async markRead(@Req() request: AuthenticatedRequest, @Body() body: unknown): Promise<void> {
    await this.records.markReadForUser(request.identity!.id, parseNotificationReadIds(body));
  }

  @Header('Cache-Control', 'no-store')
  @Post('read-all')
  @HttpCode(204)
  async markAllRead(@Req() request: AuthenticatedRequest): Promise<void> {
    await this.records.markAllReadForUser(request.identity!.id);
  }
}

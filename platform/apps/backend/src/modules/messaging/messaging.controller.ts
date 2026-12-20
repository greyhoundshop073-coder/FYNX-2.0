import { Body, Controller, Get, Header, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { DomainError } from '../../platform/errors/domain-error';
import { MessagingService } from './messaging.service';

function userIdOf(request: AuthenticatedRequest): string {
  if (!request.identity) throw new DomainError('UNAUTHENTICATED', 'Authentication is required.');
  return request.identity.id;
}

@Controller({ path: 'messages', version: '1' })
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  @Header('Cache-Control', 'no-store')
  @Get('conversations')
  listConversations(@Req() request: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    return this.messaging.listConversations(userIdOf(request), query);
  }

  @Header('Cache-Control', 'no-store')
  @Post('conversations')
  startConversation(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    return this.messaging.startDirectConversation(userIdOf(request), body);
  }

  @Header('Cache-Control', 'no-store')
  @Get('conversations/:id/messages')
  listMessages(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Query() query: Record<string, unknown>) {
    return this.messaging.listMessages(userIdOf(request), id, query);
  }

  @Header('Cache-Control', 'no-store')
  @Post('conversations/:id/messages')
  sendMessage(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.messaging.sendMessage(userIdOf(request), id, body);
  }

  @Header('Cache-Control', 'no-store')
  @Post('conversations/:id/accept')
  async acceptRequest(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    await this.messaging.acceptRequest(userIdOf(request), id);
    return { accepted: true };
  }

  @Header('Cache-Control', 'no-store')
  @Post('conversations/:id/decline')
  async declineRequest(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    await this.messaging.declineRequest(userIdOf(request), id);
    return { declined: true };
  }

  @Header('Cache-Control', 'no-store')
  @Post('conversations/:id/read')
  @HttpCode(204)
  async markRead(@Req() request: AuthenticatedRequest, @Param('id') id: string): Promise<void> {
    await this.messaging.markRead(userIdOf(request), id);
  }
}

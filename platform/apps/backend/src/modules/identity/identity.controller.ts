import { Body, Controller, Get, Header, Post, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from './session-auth.guard';
import { SessionAuthGuard } from './session-auth.guard';
import { IdentityService } from './identity.service';

@Controller({ path: 'identity', version: '1' })
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}

  @Header('Cache-Control', 'no-store')
  @Post('register')
  register(@Body() body: Record<string, unknown>) {
    return this.identity.register(body?.email, body?.password);
  }

  @Header('Cache-Control', 'no-store')
  @Post('login')
  login(@Body() body: Record<string, unknown>) {
    return this.identity.login(body?.email, body?.password);
  }

  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  @Get('me')
  me(@Req() request: AuthenticatedRequest) {
    return { user: request.identity };
  }

  @UseGuards(SessionAuthGuard)
  @Header('Cache-Control', 'no-store')
  @Post('logout')
  async logout(@Req() request: AuthenticatedRequest) {
    if (!request.identity || !request.identitySessionId) {
      return { revoked: false };
    }
    await this.identity.revokeSession(request.identity.id, request.identitySessionId);
    return { revoked: true };
  }
}

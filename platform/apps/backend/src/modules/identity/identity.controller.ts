import { Body, Controller, Delete, Get, Header, Param, Post, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { PublicRoute } from '../../platform/http/public-route.decorator';
import { IdentityService } from './identity.service';

@Controller({ path: 'identity', version: '1' })
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('register')
  register(@Body() body: Record<string, unknown>) {
    return this.identity.register(body?.email, body?.password);
  }

  @PublicRoute()
  @Header('Cache-Control', 'no-store')
  @Post('login')
  login(@Body() body: Record<string, unknown>) {
    return this.identity.login(body?.email, body?.password);
  }

  @Header('Cache-Control', 'no-store')
  @Get('me')
  me(@Req() request: AuthenticatedRequest) {
    return { user: request.identity };
  }

  @Header('Cache-Control', 'no-store')
  @Get('sessions')
  async sessions(@Req() request: AuthenticatedRequest) {
    if (!request.identity || !request.identitySessionId) return { sessions: [] };
    return { sessions: await this.identity.listSessions(request.identity.id, request.identitySessionId) };
  }

  @Header('Cache-Control', 'no-store')
  @Delete('sessions/:sessionId')
  async revokeOtherSession(
    @Param('sessionId') sessionId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    if (!request.identity || !request.identitySessionId) return { revoked: false };
    const revoked = await this.identity.revokeOtherSession(
      request.identity.id,
      sessionId,
      request.identitySessionId,
    );
    return { revoked };
  }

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

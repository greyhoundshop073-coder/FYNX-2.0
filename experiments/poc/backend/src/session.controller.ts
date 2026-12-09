import { Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { SessionService } from './session.service';
import { RateLimit } from './rate-limit';
import { bearerToken } from './validation';

@Controller('poc')
export class SessionController {
  constructor(private readonly sessions: SessionService) {}

  @Get('me')
  @RateLimit('identity')
  async me(@Headers('authorization') authorization?: string) {
    const session = await this.sessions.authenticate(bearerToken(authorization));
    return { subjectId: session.subjectId, synthetic: true };
  }

  @Post('session/revoke')
  @RateLimit('identity')
  revokeCurrentSession(@Headers('authorization') authorization?: string) {
    return this.sessions.revokeCurrentSession(bearerToken(authorization));
  }

  /**
   * Rotates the bearer token and returns the replacement once. The client must
   * discard the previous token: presenting it again is treated as reuse and
   * revokes every session in the rotation family.
   */
  @Post('session/refresh')
  @RateLimit('session-refresh')
  refreshSession(@Headers('authorization') authorization?: string) {
    return this.sessions.refreshSession(bearerToken(authorization));
  }

  @Get('users/:ownerId/private')
  @RateLimit('private-resource')
  async privateResource(
    @Param('ownerId') ownerId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.sessions.getPrivateResource(ownerId, bearerToken(authorization));
  }
}

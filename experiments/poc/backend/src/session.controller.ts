import { Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { SessionService } from './session.service';

function bearerToken(authorization?: string): string | undefined {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
}

@Controller('poc')
export class SessionController {
  constructor(private readonly sessions: SessionService) {}

  @Get('me')
  async me(@Headers('authorization') authorization?: string) {
    const session = await this.sessions.authenticate(bearerToken(authorization));
    return { subjectId: session.subjectId, synthetic: true };
  }

  @Post('session/revoke')
  revokeCurrentSession(@Headers('authorization') authorization?: string) {
    return this.sessions.revokeCurrentSession(bearerToken(authorization));
  }

  @Get('users/:ownerId/private')
  async privateResource(
    @Param('ownerId') ownerId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.sessions.getPrivateResource(ownerId, bearerToken(authorization));
  }
}

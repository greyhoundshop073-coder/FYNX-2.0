import { Injectable, UnauthorizedException } from '@nestjs/common';

export type SyntheticSession = {
  subjectId: string;
  expiresAt: number;
  revoked: boolean;
};

@Injectable()
export class SessionService {
  private readonly sessions = new Map<string, SyntheticSession>([
    ['demo-token-user-a', { subjectId: 'user-a', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
    ['demo-token-user-b', { subjectId: 'user-b', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
    ['demo-token-user-c', { subjectId: 'user-c', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
    ['demo-token-expired', { subjectId: 'user-a', expiresAt: 0, revoked: false }],
    ['demo-token-revoked', { subjectId: 'user-a', expiresAt: Number.MAX_SAFE_INTEGER, revoked: true }],
  ]);

  authenticate(token: string | undefined): SyntheticSession {
    if (!token) throw new UnauthorizedException('Missing synthetic bearer token');
    const session = this.sessions.get(token);
    if (!session || session.revoked || session.expiresAt <= Date.now()) {
      throw new UnauthorizedException('Invalid, expired or revoked session');
    }
    return session;
  }

  revokeCurrentSession(token: string | undefined): { revoked: true } {
    const session = this.authenticate(token);
    session.revoked = true;
    return { revoked: true };
  }

  getPrivateResource(ownerId: string, token: string | undefined) {
    const session = this.authenticate(token);
    if (session.subjectId !== ownerId) {
      throw new UnauthorizedException('Resource is not accessible to this principal');
    }
    return { ownerId, resourceId: `private-${ownerId}`, synthetic: true };
  }
}

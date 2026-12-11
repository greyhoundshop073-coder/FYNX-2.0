import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { IdentityService, type PublicIdentity } from './identity.service';

export interface AuthenticatedRequest extends Request {
  identity?: PublicIdentity;
  identitySessionId?: string;
}

/** Resolves the opaque bearer token against PostgreSQL on every protected request. */
@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly identity: IdentityService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const authenticated = await this.identity.authenticate(authorization);
    request.identity = authenticated.user;
    request.identitySessionId = authenticated.sessionId;
    return true;
  }
}

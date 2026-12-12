import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { PUBLIC_ROUTE_METADATA } from '../../platform/http/public-route.decorator';
import { IdentityService } from './identity.service';

export type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';

/** Routes are protected by default; opt out only with an explicit @PublicRoute. */
@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly identity: IdentityService, private readonly reflector: Reflector) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_ROUTE_METADATA, [context.getHandler(), context.getClass()]);
    if (isPublic === true) return true;
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authenticated = await this.identity.authenticate(request.headers.authorization);
    request.identity = authenticated.user;
    request.identitySessionId = authenticated.sessionId;
    return true;
  }
}

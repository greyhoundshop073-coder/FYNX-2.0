import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { DomainError } from '../../platform/errors/domain-error';
import { PUBLIC_ROUTE_METADATA } from '../../platform/http/public-route.decorator';
import { REQUIRED_ROLES_METADATA } from '../../platform/http/roles.decorator';
import { IdentityService } from './identity.service';
import type { IdentityRole } from './identity.policy';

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
    const requiredRoles = this.reflector.getAllAndOverride<IdentityRole[]>(REQUIRED_ROLES_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (requiredRoles && requiredRoles.length > 0 && !requiredRoles.includes(authenticated.user.role)) {
      throw new DomainError('FORBIDDEN', 'Your account role is not authorized for this action.');
    }
    return true;
  }
}

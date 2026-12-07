import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { PrivateResourceAccessService } from './private-resource-access.service';

function bearerToken(authorization?: string): string | undefined {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
}

@Controller('poc')
export class PrivateResourceAccessController {
  constructor(private readonly access: PrivateResourceAccessService) {}

  @Get('users/:ownerId/private/:resourceId')
  getPrivateResource(
    @Param('ownerId') ownerId: string,
    @Param('resourceId') resourceId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.access.getPrivateResource(ownerId, resourceId, bearerToken(authorization));
  }

  @Get('users/:ownerId/private/:resourceId/subscription/authorize')
  authorizeProtectedSubscription(
    @Param('ownerId') ownerId: string,
    @Param('resourceId') resourceId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.access.authorizeProtectedSubscription(
      ownerId,
      resourceId,
      bearerToken(authorization),
    );
  }

  @Post('users/:ownerId/private/:resourceId/grants/:granteeId/revoke')
  revokeViewerAccess(
    @Param('ownerId') ownerId: string,
    @Param('resourceId') resourceId: string,
    @Param('granteeId') granteeId: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: unknown,
  ) {
    const idempotencyKey =
      typeof body === 'object' && body !== null && 'idempotencyKey' in body
        ? (body as { idempotencyKey?: unknown }).idempotencyKey
        : undefined;

    return this.access.revokeViewerAccess(
      ownerId,
      resourceId,
      granteeId,
      bearerToken(authorization),
      idempotencyKey,
    );
  }
}

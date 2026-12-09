import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { PrivateResourceAccessService } from './private-resource-access.service';
import { RateLimit } from './rate-limit';
import { bearerToken, requireIdempotencyKey, requireObject } from './validation';

@Controller('poc')
export class PrivateResourceAccessController {
  constructor(private readonly access: PrivateResourceAccessService) {}

  @Get('users/:ownerId/private/:resourceId')
  @RateLimit('private-resource')
  getPrivateResource(
    @Param('ownerId') ownerId: string,
    @Param('resourceId') resourceId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.access.getPrivateResource(ownerId, resourceId, bearerToken(authorization));
  }

  @Get('users/:ownerId/private/:resourceId/subscription/authorize')
  @RateLimit('private-resource')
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
  @RateLimit('identity')
  revokeViewerAccess(
    @Param('ownerId') ownerId: string,
    @Param('resourceId') resourceId: string,
    @Param('granteeId') granteeId: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() body: unknown,
  ) {
    const payload = requireObject(body);
    const idempotencyKey = requireIdempotencyKey(payload.idempotencyKey);

    return this.access.revokeViewerAccess(
      ownerId,
      resourceId,
      granteeId,
      bearerToken(authorization),
      idempotencyKey,
    );
  }
}

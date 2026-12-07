import { BadRequestException, Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { ActingIdentityService } from './acting-identity.service';
import { SessionService } from './session.service';
import { RateLimit } from './rate-limit';
import { bearerToken, requireObject } from './validation';

@Controller('poc')
export class ActingIdentityController {
  constructor(
    private readonly identities: ActingIdentityService,
    private readonly sessions: SessionService,
  ) {}

  @Get('acting-identities')
  @RateLimit('identity')
  async list(@Headers('authorization') authorization?: string) {
    return this.identities.listActingIdentities(bearerToken(authorization));
  }

  @Post('acting-identity')
  @RateLimit('identity')
  async select(
    @Headers('authorization') authorization: string | undefined,
    @Body() payload: unknown,
  ) {
    const body = requireObject(payload);

    if (body.type === 'personal') {
      if (body.shopId !== undefined) {
        throw new BadRequestException('Personal identity selection must not include a shopId');
      }
      const session = await this.sessions.authenticate(bearerToken(authorization));
      return this.identities.selectPersonalIdentity(session.subjectId);
    }

    if (body.type === 'shop') {
      if (typeof body.shopId !== 'string' || !body.shopId.trim() || body.shopId.length > 64) {
        throw new BadRequestException('A valid shopId is required for shop identity selection');
      }
      return this.identities.getShopContext(bearerToken(authorization), body.shopId);
    }

    throw new BadRequestException('Identity type must be personal or shop');
  }

  @Get('shops/:shopId/context')
  @RateLimit('identity')
  async shopContext(
    @Param('shopId') shopId: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.identities.getShopContext(bearerToken(authorization), shopId);
  }

  @Get('shops/:shopId/settings/:settingKey')
  @RateLimit('identity')
  async ownerSetting(
    @Param('shopId') shopId: string,
    @Param('settingKey') settingKey: string,
    @Headers('authorization') authorization?: string,
  ) {
    return this.identities.readOwnerSetting(bearerToken(authorization), shopId, settingKey);
  }
}

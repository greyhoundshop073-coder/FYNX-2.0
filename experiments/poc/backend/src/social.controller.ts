import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { SocialService } from './social.service';

function bearerToken(authorization: string | undefined): string | undefined {
  if (!authorization) return undefined;
  const [scheme, token] = authorization.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer') return undefined;
  return token?.trim() || undefined;
}

/**
 * TASK-04 media, TASK-05 post publication and TASK-07 notification target
 * endpoints. Every route derives the acting identity from the session token
 * only; no route accepts a caller-supplied user id.
 */
@Controller('poc')
export class SocialController {
  constructor(private readonly social: SocialService) {}

  @Post('media/assets')
  @HttpCode(201)
  async registerAsset(
    @Headers('authorization') authorization: string | undefined,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body() body: unknown,
  ) {
    return this.social.registerAsset(bearerToken(authorization), idempotencyKey, body);
  }

  @Post('media/assets/:assetId/complete')
  @HttpCode(200)
  async completeAsset(
    @Headers('authorization') authorization: string | undefined,
    @Param('assetId') assetId: string,
  ) {
    return this.social.completeAsset(bearerToken(authorization), assetId);
  }

  @Get('media/assets/:assetId')
  async getAsset(
    @Headers('authorization') authorization: string | undefined,
    @Param('assetId') assetId: string,
  ) {
    return this.social.getAsset(bearerToken(authorization), assetId);
  }

  @Post('posts')
  @HttpCode(201)
  async createPost(
    @Headers('authorization') authorization: string | undefined,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body() body: unknown,
  ) {
    return this.social.createPost(bearerToken(authorization), idempotencyKey, body);
  }

  @Get('posts/:postId')
  async getPost(
    @Headers('authorization') authorization: string | undefined,
    @Param('postId') postId: string,
  ) {
    return this.social.getPost(bearerToken(authorization), postId);
  }

  @Get('notifications/:notificationId/target')
  async notificationTarget(
    @Headers('authorization') authorization: string | undefined,
    @Param('notificationId') notificationId: string,
  ) {
    return this.social.notificationTarget(bearerToken(authorization), notificationId);
  }
}

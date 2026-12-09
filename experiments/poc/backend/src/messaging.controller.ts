import { BadRequestException, Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { RateLimit } from './rate-limit';
import { bearerToken, requireIdempotencyKey, requireObject, rejectUnsupportedFields } from './validation';

type MessagePayload = {
  idempotencyKey?: unknown;
  body?: unknown;
  contextProductId?: unknown;
};

@Controller('poc/conversations')
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  @Post(':conversationId/messages')
  @RateLimit('messaging-send')
  async send(
    @Param('conversationId') conversationId: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() payload: unknown,
  ) {
    const body = requireObject(payload, 'Message payload must be an object') as MessagePayload;
    rejectUnsupportedFields(
      body as Record<string, unknown>,
      ['idempotencyKey', 'body', 'contextProductId'],
      'Chat accepts message text and a canonical product reference only',
    );
    if (typeof body.body !== 'string' || !body.body.trim() || body.body.length > 4000) {
      throw new BadRequestException('Message body must contain 1 to 4000 characters');
    }
    const idempotencyKey = requireIdempotencyKey(body.idempotencyKey);
    if (
      body.contextProductId !== undefined &&
      body.contextProductId !== null &&
      (typeof body.contextProductId !== 'string' ||
        !body.contextProductId.trim() ||
        body.contextProductId.length > 128)
    ) {
      throw new BadRequestException('Product context must be a product reference');
    }

    return this.messaging.sendMessage({
      conversationId,
      sessionToken: bearerToken(authorization),
      idempotencyKey,
      body: body.body,
      contextProductId: typeof body.contextProductId === 'string' ? body.contextProductId : null,
    });
  }

  @Get(':conversationId/messages')
  @RateLimit('messaging-read')
  async read(
    @Param('conversationId') conversationId: string,
    @Headers('authorization') authorization: string | undefined,
    @Query('afterId') afterId?: string,
    @Query('limit') limit?: string,
  ) {
    const cursor = afterId === undefined ? 0 : Number(afterId);
    const pageSize = limit === undefined ? 100 : Number(limit);
    if (!Number.isSafeInteger(cursor) || cursor < 0) {
      throw new BadRequestException('afterId must be a non-negative message id');
    }
    if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new BadRequestException('limit must be between 1 and 100');
    }

    const messages = await this.messaging.readMessages({
      conversationId,
      sessionToken: bearerToken(authorization),
      afterId: cursor,
      limit: pageSize,
    });
    return { messages };
  }
}

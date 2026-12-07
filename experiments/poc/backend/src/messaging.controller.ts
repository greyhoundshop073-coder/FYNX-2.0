import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { SessionService } from './session.service';

type MessagePayload = {
  idempotencyKey?: unknown;
  body?: unknown;
  contextProductId?: unknown;
};

function bearerToken(authorization?: string): string | undefined {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
}

@Controller('poc/conversations')
export class MessagingController {
  constructor(
    private readonly messaging: MessagingService,
    private readonly sessions: SessionService,
  ) {}

  @Post(':conversationId/messages')
  async send(
    @Param('conversationId') conversationId: string,
    @Headers('authorization') authorization: string | undefined,
    @Body() payload: MessagePayload,
  ) {
    const session = await this.sessions.authenticate(bearerToken(authorization));
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new BadRequestException('Message payload must be an object');
    }
    const unsupportedFields = Object.keys(payload).filter(
      (key) => !['idempotencyKey', 'body', 'contextProductId'].includes(key),
    );
    if (unsupportedFields.length > 0) {
      throw new BadRequestException('Chat accepts message text and a canonical product reference only');
    }
    if (typeof payload.body !== 'string' || !payload.body.trim() || payload.body.length > 4000) {
      throw new BadRequestException('Message body must contain 1 to 4000 characters');
    }
    if (
      typeof payload.idempotencyKey !== 'string' ||
      !payload.idempotencyKey.trim() ||
      payload.idempotencyKey.length > 128
    ) {
      throw new BadRequestException('A valid idempotency key is required');
    }
    if (
      payload.contextProductId !== undefined &&
      payload.contextProductId !== null &&
      (typeof payload.contextProductId !== 'string' || !payload.contextProductId.trim() || payload.contextProductId.length > 128)
    ) {
      throw new BadRequestException('Product context must be a product reference');
    }

    return this.messaging.sendMessage({
      conversationId,
      senderId: session.subjectId,
      idempotencyKey: payload.idempotencyKey,
      body: payload.body,
      contextProductId: typeof payload.contextProductId === 'string' ? payload.contextProductId : null,
    });
  }

  @Get(':conversationId/messages')
  async read(
    @Param('conversationId') conversationId: string,
    @Headers('authorization') authorization: string | undefined,
    @Query('afterId') afterId?: string,
    @Query('limit') limit?: string,
  ) {
    const session = await this.sessions.authenticate(bearerToken(authorization));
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
      userId: session.subjectId,
      afterId: cursor,
      limit: pageSize,
    });
    return { messages };
  }
}

import { createHash } from 'node:crypto';
import { Body, Controller, Get, Headers, HttpCode, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { DomainError } from '../../platform/errors/domain-error';
import { OutboxService } from '../../platform/outbox/outbox.service';
import { PublicRoute } from '../../platform/http/public-route.decorator';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_MESSAGE_LENGTH = 500;
const MIN_KEY_LENGTH = 8;
const MAX_KEY_LENGTH = 200;

export const ECHO_TOPIC = 'system.echo.requested';

export interface EchoRequest {
  message: string;
}

export interface EchoResponse {
  accepted: true;
  message: string;
  replayed: boolean;
}

function parseEchoRequest(body: unknown): EchoRequest {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new DomainError('VALIDATION_FAILED', 'Request body must be a JSON object.', {
      field: 'body',
    });
  }
  const message = (body as Record<string, unknown>).message;
  if (typeof message !== 'string' || message.trim() === '') {
    throw new DomainError('VALIDATION_FAILED', 'message is required and must be a non-empty string.', {
      field: 'message',
    });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new DomainError(
      'VALIDATION_FAILED',
      `message must be at most ${MAX_MESSAGE_LENGTH} characters.`,
      { field: 'message', maxLength: MAX_MESSAGE_LENGTH },
    );
  }
  return { message: message.trim() };
}

/**
 * P2-003 reference module.
 *
 * It exists to prove the platform contracts end to end rather than to model a
 * product domain: a versioned route, a single-owner transaction, a required
 * idempotency key with replay, and an event published through the outbox in the
 * same commit. Product modules copy this shape; they do not invent a new one.
 */
@Controller({ path: 'system', version: '1' })
export class SystemController {
  constructor(
    private readonly unitOfWork: UnitOfWork,
    private readonly outbox: OutboxService,
  ) {}

  @PublicRoute()
  @Post('echo')
  @HttpCode(201)
  async echo(
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EchoResponse> {
    const request = parseEchoRequest(body);

    const idempotencyKey = (idempotencyHeader ?? '').trim();
    if (idempotencyKey === '') {
      throw new DomainError(
        'IDEMPOTENCY_KEY_REQUIRED',
        'An Idempotency-Key header is required: this endpoint is safe to retry.',
        { header: 'Idempotency-Key' },
      );
    }
    if (idempotencyKey.length < MIN_KEY_LENGTH || idempotencyKey.length > MAX_KEY_LENGTH) {
      throw new DomainError(
        'VALIDATION_FAILED',
        `Idempotency-Key must be ${MIN_KEY_LENGTH}-${MAX_KEY_LENGTH} characters.`,
        { header: 'Idempotency-Key' },
      );
    }

    const requestHash = createHash('sha256').update(JSON.stringify(request)).digest('hex');

    const outcome = await this.unitOfWork.run<EchoResponse>(
      { module: 'system', idempotencyKey, requestHash },
      async () => ({
        response: { accepted: true, message: request.message, replayed: false },
        events: [
          {
            topic: ECHO_TOPIC,
            payload: { message: request.message },
            idempotencyKey,
            headers: { 'fynx-module': 'system' },
          },
        ],
      }),
    );

    response.setHeader('Idempotency-Replayed', String(outcome.replayed));
    return { ...outcome.response, replayed: outcome.replayed };
  }

  @Get('outbox')
  async outboxStats(): Promise<Record<string, number>> {
    return this.outbox.stats();
  }

  @Get('outbox/:id')
  async outboxMessage(@Param('id') id: string) {
    if (!UUID_PATTERN.test(id)) {
      throw new DomainError('VALIDATION_FAILED', 'id must be a UUID.', { field: 'id' });
    }
    const record = await this.outbox.findById(id);
    if (record === null) {
      throw new DomainError('NOT_FOUND', 'Outbox message not found.', { id });
    }
    return record;
  }
}

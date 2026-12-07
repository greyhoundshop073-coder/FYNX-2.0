import { Controller, Headers, Post, RawBodyRequest, Req } from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import { PaymentWebhookService } from './payment-webhook.service';
import { RateLimit } from './rate-limit';

@Controller('poc/webhooks')
export class PaymentWebhookController {
  constructor(private readonly payments: PaymentWebhookService) {}

  @Post('payment')
  @RateLimit('webhook')
  receive(
    @Req() request: RawBodyRequest<IncomingMessage>,
    @Headers('x-fynx-poc-signature') signature?: string,
    @Headers('x-fynx-poc-timestamp') timestamp?: string,
  ) {
    return this.payments.receive(request.rawBody, signature, timestamp);
  }
}

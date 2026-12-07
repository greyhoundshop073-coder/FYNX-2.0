import { Controller, Headers, Post, RawBodyRequest, Req } from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import { PaymentWebhookService } from './payment-webhook.service';

@Controller('poc/webhooks')
export class PaymentWebhookController {
  constructor(private readonly payments: PaymentWebhookService) {}

  @Post('payment')
  receive(
    @Req() request: RawBodyRequest<IncomingMessage>,
    @Headers('x-fynx-poc-signature') signature?: string,
  ) {
    return this.payments.receive(request.rawBody, signature);
  }
}

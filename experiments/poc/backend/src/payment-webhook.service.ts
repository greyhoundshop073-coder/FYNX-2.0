import { createHash } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { PostgresPoolService } from './postgres-pool.service';
import { verifyWebhookSignature } from './invariants';

type SyntheticPaymentEvent = {
  id: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.refunded';
  reference: string;
  amountMinor: number;
  currency: string;
};

function parsePaymentEvent(rawBody: Buffer): SyntheticPaymentEvent {
  let value: unknown;
  try {
    value = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new BadRequestException('Webhook body must be valid JSON');
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('Webhook body must be a JSON object');
  }
  const event = value as Record<string, unknown>;
  if (typeof event.id !== 'string' || !/^[A-Za-z0-9._:-]{1,128}$/.test(event.id)) {
    throw new BadRequestException('Webhook event ID is invalid');
  }
  if (
    typeof event.type !== 'string' ||
    !['payment.succeeded', 'payment.failed', 'payment.refunded'].includes(event.type)
  ) {
    throw new BadRequestException('Webhook event type is unsupported');
  }
  if (typeof event.reference !== 'string' || !event.reference.trim() || event.reference.length > 128) {
    throw new BadRequestException('Payment reference is invalid');
  }
  if (typeof event.amountMinor !== 'number' || !Number.isSafeInteger(event.amountMinor) || event.amountMinor <= 0) {
    throw new BadRequestException('amountMinor must be a positive safe integer');
  }
  if (typeof event.currency !== 'string' || !/^[A-Z]{3}$/.test(event.currency)) {
    throw new BadRequestException('Currency must be a three-letter uppercase code');
  }
  return {
    id: event.id,
    type: event.type as SyntheticPaymentEvent['type'],
    reference: event.reference.trim(),
    amountMinor: event.amountMinor,
    currency: event.currency,
  };
}

@Injectable()
export class PaymentWebhookService implements OnModuleInit {
  constructor(private readonly database: PostgresPoolService) {}

  private get enabled(): boolean {
    return process.env.POC_MODE === 'true' && Boolean(process.env.DATABASE_URL);
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_payment_webhook_events (
        event_id text PRIMARY KEY,
        event_type text NOT NULL CHECK (event_type IN ('payment.succeeded', 'payment.failed', 'payment.refunded')),
        payload_hash char(64) NOT NULL CHECK (payload_hash ~ '^[0-9a-f]{64}$'),
        received_at timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  async receive(rawBody: Buffer | undefined, signature: string | undefined) {
    if (!this.enabled) {
      throw new InternalServerErrorException('Payment webhook requires the isolated POC database configuration');
    }
    if (!Buffer.isBuffer(rawBody) || rawBody.length === 0 || rawBody.length > 65_536) {
      throw new BadRequestException('A non-empty raw webhook body up to 64 KiB is required');
    }
    const secret = process.env.POC_WEBHOOK_SECRET;
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException('POC_WEBHOOK_SECRET must contain at least 32 characters');
    }
    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const event = parsePaymentEvent(rawBody);
    const payloadHash = createHash('sha256').update(rawBody).digest('hex');
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        `INSERT INTO public.fynx_poc_payment_webhook_events (event_id, event_type, payload_hash)
         VALUES ($1, $2, $3)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [event.id, event.type, payloadHash],
      );
      if (inserted.rowCount === 0) {
        const existing = await client.query<{ event_type: string; payload_hash: string }>(
          `SELECT event_type, payload_hash
           FROM public.fynx_poc_payment_webhook_events
           WHERE event_id = $1
           FOR SHARE`,
          [event.id],
        );
        if (existing.rowCount !== 1) {
          throw new InternalServerErrorException('Webhook idempotency record was not found after conflict');
        }
        if (existing.rows[0].event_type !== event.type || existing.rows[0].payload_hash !== payloadHash) {
          throw new ConflictException('Webhook event ID was already used with different event data');
        }
        await client.query('COMMIT');
        return { accepted: true, duplicate: true, eventId: event.id, synthetic: true };
      }
      await client.query('COMMIT');
      return {
        accepted: true,
        duplicate: false,
        eventId: event.id,
        eventType: event.type,
        synthetic: true,
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}

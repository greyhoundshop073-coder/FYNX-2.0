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
import { resolveWebhookDelivery, verifyWebhookSignature } from './invariants';

type SyntheticPaymentEvent = {
  id: string;
  type: 'payment.succeeded' | 'payment.failed' | 'payment.refunded';
  reference: string;
  amountMinor: number;
  currency: string;
  /**
   * Optional provider-side monotonic sequence for this reference. When a
   * provider supplies it, out-of-order redelivery can be detected; when it is
   * absent, arrival order remains the only ordering information available.
   */
  sequence?: number;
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
  if (event.sequence !== undefined) {
    if (
      typeof event.sequence !== 'number' ||
      !Number.isSafeInteger(event.sequence) ||
      event.sequence < 0
    ) {
      throw new BadRequestException('sequence must be a non-negative safe integer');
    }
  }
  return {
    id: event.id,
    type: event.type as SyntheticPaymentEvent['type'],
    reference: event.reference.trim(),
    amountMinor: event.amountMinor,
    currency: event.currency,
    ...(event.sequence === undefined ? {} : { sequence: event.sequence as number }),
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
    // Ordering metadata is additive so existing POC databases upgrade in place.
    await this.database.pool.query(`
      ALTER TABLE public.fynx_poc_payment_webhook_events
        ADD COLUMN IF NOT EXISTS reference text,
        ADD COLUMN IF NOT EXISTS event_sequence bigint
    `);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_payment_webhook_reference_state (
        reference text PRIMARY KEY,
        last_sequence bigint,
        last_event_id text,
        last_event_type text,
        updated_at timestamptz NOT NULL DEFAULT now()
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
        `INSERT INTO public.fynx_poc_payment_webhook_events
           (event_id, event_type, payload_hash, reference, event_sequence)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [
          event.id,
          event.type,
          payloadHash,
          event.reference,
          event.sequence === undefined ? null : String(event.sequence),
        ],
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
        return {
          accepted: true,
          duplicate: true,
          applied: false,
          stale: false,
          eventId: event.id,
          synthetic: true,
        };
      }

      // Serialize concurrent deliveries for the same reference so two events
      // cannot both observe the same "last applied" state.
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [event.reference]);
      const state = await client.query<{ last_sequence: string | null; last_event_id: string | null }>(
        `SELECT last_sequence, last_event_id
         FROM public.fynx_poc_payment_webhook_reference_state
         WHERE reference = $1`,
        [event.reference],
      );
      const lastAppliedSequence =
        state.rowCount === 1 && state.rows[0].last_sequence !== null
          ? Number(state.rows[0].last_sequence)
          : null;
      const lastAppliedEventId = state.rowCount === 1 ? state.rows[0].last_event_id : null;

      const decision = resolveWebhookDelivery({
        eventId: event.id,
        ...(event.sequence === undefined ? {} : { eventSequence: event.sequence }),
        lastAppliedSequence,
        lastAppliedEventId,
      });

      if (decision.applied) {
        await client.query(
          `INSERT INTO public.fynx_poc_payment_webhook_reference_state
             (reference, last_sequence, last_event_id, last_event_type, updated_at)
           VALUES ($1, $2, $3, $4, now())
           ON CONFLICT (reference) DO UPDATE
             SET last_sequence = EXCLUDED.last_sequence,
                 last_event_id = EXCLUDED.last_event_id,
                 last_event_type = EXCLUDED.last_event_type,
                 updated_at = now()`,
          [
            event.reference,
            decision.nextSequence === null ? null : String(decision.nextSequence),
            decision.nextEventId,
            event.type,
          ],
        );
      }

      await client.query('COMMIT');
      return {
        accepted: true,
        duplicate: false,
        applied: decision.applied,
        stale: decision.stale,
        eventId: event.id,
        eventType: event.type,
        reference: event.reference,
        sequence: event.sequence ?? null,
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

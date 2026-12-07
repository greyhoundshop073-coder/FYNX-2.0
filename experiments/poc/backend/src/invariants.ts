import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export type JournalEntry = {
  debit: number;
  credit: number;
  status: 'pending' | 'posted';
};

/** Money is integer minor units; totals use BigInt to avoid floating-point drift. */
export function isBalanced(entries: JournalEntry[]): boolean {
  if (entries.length < 2) return false;
  const valid = entries.every((entry) =>
    Number.isSafeInteger(entry.debit) &&
    Number.isSafeInteger(entry.credit) &&
    entry.debit >= 0 &&
    entry.credit >= 0 &&
    ((entry.debit === 0) !== (entry.credit === 0)),
  );
  if (!valid) return false;
  const debits = entries.reduce((sum, entry) => sum + BigInt(entry.debit), 0n);
  const credits = entries.reduce((sum, entry) => sum + BigInt(entry.credit), 0n);
  return debits > 0n && credits > 0n && debits === credits;
}

/** Verify HMAC-SHA256 over the exact, unparsed webhook request bytes. */
export function verifyWebhookSignature(
  rawBody: Buffer | string,
  signature: string | undefined,
  secret: string | undefined,
): boolean {
  if (!signature || !secret) return false;
  const match = /^sha256=([a-f0-9]{64})$/i.exec(signature.trim());
  if (!match) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const supplied = Buffer.from(match[1], 'hex');
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

/**
 * Signed-timestamp webhook protection.
 *
 * The signature covers `${timestamp}.${rawBody}` so a captured signature
 * cannot be replayed against a different timestamp, and a timestamp outside
 * the accepted window is refused before any state is read or written.
 */
export const DEFAULT_WEBHOOK_MAX_SKEW_SECONDS = 300;
export const MIN_WEBHOOK_MAX_SKEW_SECONDS = 30;
export const MAX_WEBHOOK_MAX_SKEW_SECONDS = 3_600;

export type WebhookRejectionReason =
  | 'signature_invalid'
  | 'timestamp_missing'
  | 'timestamp_invalid'
  | 'timestamp_expired'
  | 'timestamp_future'
  | 'payload_invalid'
  | 'payload_conflict';

export type WebhookSignatureCheck = {
  ok: boolean;
  reason?: WebhookRejectionReason;
  signedAtMs: number | null;
  skewMs: number | null;
};

/** Bounded configuration: an unbounded skew window would defeat replay defence. */
export function resolveWebhookMaxSkewSeconds(env: NodeJS.ProcessEnv = process.env): number {
  const raw = env.POC_WEBHOOK_MAX_SKEW_SECONDS;
  if (raw === undefined || raw.trim() === '') return DEFAULT_WEBHOOK_MAX_SKEW_SECONDS;
  const parsed = Number(raw);
  if (
    !Number.isInteger(parsed) ||
    parsed < MIN_WEBHOOK_MAX_SKEW_SECONDS ||
    parsed > MAX_WEBHOOK_MAX_SKEW_SECONDS
  ) {
    throw new Error(
      `POC_WEBHOOK_MAX_SKEW_SECONDS must be an integer between ${MIN_WEBHOOK_MAX_SKEW_SECONDS} and ${MAX_WEBHOOK_MAX_SKEW_SECONDS}`,
    );
  }
  return parsed;
}

export function webhookSignaturePayload(rawBody: Buffer | string, timestamp: string): Buffer {
  const body = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf8');
  return Buffer.concat([Buffer.from(`${timestamp}.`, 'utf8'), body]);
}

export function verifyTimestampedWebhookSignature(
  rawBody: Buffer | string,
  signature: string | undefined,
  timestamp: string | undefined,
  secret: string | undefined,
  maxSkewSeconds: number,
  nowMs: number = Date.now(),
): WebhookSignatureCheck {
  if (!signature || !secret) {
    return { ok: false, reason: 'signature_invalid', signedAtMs: null, skewMs: null };
  }
  if (timestamp === undefined || timestamp.trim() === '') {
    return { ok: false, reason: 'timestamp_missing', signedAtMs: null, skewMs: null };
  }
  const normalized = timestamp.trim();
  if (!/^\d{1,12}$/.test(normalized)) {
    return { ok: false, reason: 'timestamp_invalid', signedAtMs: null, skewMs: null };
  }
  const signedAtMs = Number(normalized) * 1000;
  if (!Number.isSafeInteger(signedAtMs)) {
    return { ok: false, reason: 'timestamp_invalid', signedAtMs: null, skewMs: null };
  }
  const skewMs = nowMs - signedAtMs;
  const toleranceMs = maxSkewSeconds * 1000;
  if (skewMs > toleranceMs) {
    return { ok: false, reason: 'timestamp_expired', signedAtMs, skewMs };
  }
  if (skewMs < -toleranceMs) {
    return { ok: false, reason: 'timestamp_future', signedAtMs, skewMs };
  }
  const match = /^sha256=([a-f0-9]{64})$/i.exec(signature.trim());
  if (!match) {
    return { ok: false, reason: 'signature_invalid', signedAtMs, skewMs };
  }
  const expected = createHmac('sha256', secret)
    .update(webhookSignaturePayload(rawBody, normalized))
    .digest();
  const supplied = Buffer.from(match[1], 'hex');
  const valid = supplied.length === expected.length && timingSafeEqual(expected, supplied);
  return valid
    ? { ok: true, signedAtMs, skewMs }
    : { ok: false, reason: 'signature_invalid', signedAtMs, skewMs };
}

/** In-memory unit-test registry; durable receipt handling is tested separately. */
export class SyntheticWebhookRegistry {
  private readonly processed = new Map<string, string>();

  accept(
    eventId: string,
    rawBody: Buffer | string,
    signature: string | undefined,
    secret: string | undefined,
  ): 'accepted' | 'duplicate' {
    const normalizedId = eventId.trim();
    if (!normalizedId || normalizedId.length > 128) {
      throw new Error('Webhook event ID is required and must be at most 128 characters');
    }
    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      throw new Error('Invalid webhook signature');
    }
    const payloadHash = createHash('sha256').update(rawBody).digest('hex');
    const previousHash = this.processed.get(normalizedId);
    if (previousHash) {
      if (previousHash !== payloadHash) {
        throw new Error('Webhook event ID was reused with a different payload');
      }
      return 'duplicate';
    }
    this.processed.set(normalizedId, payloadHash);
    return 'accepted';
  }
}

export type WebhookDeliveryDecision = {
  applied: boolean;
  stale: boolean;
  nextSequence: number | null;
  nextEventId: string | null;
};

/**
 * Resolve webhook delivery ordering for a single payment reference.
 *
 * FYNX-P0-005 defect: the webhook only deduplicated by event ID. A provider
 * that re-delivers an older event (a `payment.failed` that lost a race with
 * `payment.succeeded`) was recorded as the newest state of that reference,
 * because nothing tracked per-reference progress.
 *
 * When the provider supplies a monotonic `sequence`, an event is applied only
 * if it is strictly newer than the last applied sequence for that reference.
 * Events without a sequence keep arrival-order semantics, which is the only
 * ordering information available in that case.
 */
export function resolveWebhookDelivery(input: {
  eventId: string;
  eventSequence?: number;
  lastAppliedSequence?: number | null;
  lastAppliedEventId?: string | null;
}): WebhookDeliveryDecision {
  const { eventId, eventSequence } = input;
  if (eventSequence !== undefined) {
    if (!Number.isSafeInteger(eventSequence) || eventSequence < 0) {
      throw new Error('Webhook event sequence must be a non-negative safe integer');
    }
  }

  const previousSequence = input.lastAppliedSequence ?? null;
  const previousEventId = input.lastAppliedEventId ?? null;

  if (eventSequence === undefined) {
    return { applied: true, stale: false, nextSequence: previousSequence, nextEventId: eventId };
  }

  if (previousSequence !== null && eventSequence <= previousSequence) {
    return {
      applied: false,
      stale: true,
      nextSequence: previousSequence,
      nextEventId: previousEventId,
    };
  }

  return { applied: true, stale: false, nextSequence: eventSequence, nextEventId: eventId };
}

export function reserveInventory(stock: number, quantity: number): number {
  if (!Number.isInteger(stock) || !Number.isInteger(quantity) || quantity < 1 || stock < quantity) {
    throw new Error('Insufficient inventory');
  }
  return stock - quantity;
}

export function canExecuteConsequentialAiAction(input: {
  authenticated: boolean;
  authorizedForScope: boolean;
  explicitlyConfirmed: boolean;
}): boolean {
  return input.authenticated && input.authorizedForScope && input.explicitlyConfirmed;
}

export function uniqueDelivery<T>(seen: Set<string>, idempotencyKey: string, payload: T): T | null {
  if (seen.has(idempotencyKey)) return null;
  seen.add(idempotencyKey);
  return payload;
}

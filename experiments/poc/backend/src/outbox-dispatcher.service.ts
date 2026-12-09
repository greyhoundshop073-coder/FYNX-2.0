import { randomUUID } from 'node:crypto';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PostgresPoolService } from './postgres-pool.service';

type OutboxEvent = {
  id: string;
  event_key: string;
  event_type: string;
  aggregate_id: string;
  payload: Record<string, unknown>;
  attempts: number;
  lock_token: string;
};

type DeliveryHandler = (event: {
  eventKey: string;
  eventType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
}) => Promise<void>;

function tableNames() {
  const schema = process.env.POC_MESSAGING_SCHEMA ?? 'fynx_poc_messaging';
  if (!/^[a-z0-9_]{1,48}$/.test(schema)) {
    throw new InternalServerErrorException('Invalid isolated POC schema name');
  }
  return {
    outbox: `"${schema}"."outbox"`,
    deliveries: `"${schema}"."outbox_deliveries"`,
  };
}

/**
 * At-least-once outbox dispatcher. Claiming is lease-based and safe across
 * concurrent workers. Delivery handlers MUST be idempotent on eventKey:
 * a worker can crash after an external side effect but before acknowledgement.
 */
@Injectable()
export class OutboxDispatcher {
  private readonly tables = tableNames();
  private readonly outboxTable = this.tables.outbox;
  private readonly deliveriesTable = this.tables.deliveries;

  constructor(private readonly database: PostgresPoolService) {}

  private assertPocMode() {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new InternalServerErrorException('Outbox dispatcher requires isolated POC database configuration');
    }
  }

  private async claim(limit: number, leaseSeconds: number): Promise<OutboxEvent[]> {
    const client = await this.database.pool.connect();
    const token = randomUUID();
    try {
      await client.query('BEGIN');
      const result = await client.query<OutboxEvent>(
        `WITH candidates AS (
           SELECT id FROM ${this.outboxTable}
           WHERE published_at IS NULL
             AND dead_lettered_at IS NULL
             AND available_at <= now()
             AND (locked_until IS NULL OR locked_until < now())
           ORDER BY id
           FOR UPDATE SKIP LOCKED
           LIMIT $1
         )
         UPDATE ${this.outboxTable} AS o
         SET lock_token = $2,
             locked_until = now() + ($3::int * interval '1 second'),
             attempts = attempts + 1
         FROM candidates
         WHERE o.id = candidates.id
         RETURNING o.id, o.event_key, o.event_type, o.aggregate_id, o.payload,
                   o.attempts, o.lock_token`,
        [limit, token, leaseSeconds],
      );
      await client.query('COMMIT');
      return result.rows;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  private async acknowledge(event: OutboxEvent): Promise<boolean> {
    const result = await this.database.pool.query(
      `UPDATE ${this.outboxTable}
       SET published_at = now(), lock_token = NULL, locked_until = NULL, last_error = NULL
       WHERE id = $1 AND lock_token = $2 AND published_at IS NULL`,
      [event.id, event.lock_token],
    );
    return result.rowCount === 1;
  }

  /** Extend the single in-flight event's lease while its handler is running. */
  private async renewLease(event: OutboxEvent, leaseSeconds: number): Promise<boolean> {
    const result = await this.database.pool.query(
      `UPDATE ${this.outboxTable}
       SET locked_until = now() + ($3::int * interval '1 second')
       WHERE id = $1 AND lock_token = $2 AND published_at IS NULL
       RETURNING id`,
      [event.id, event.lock_token, leaseSeconds],
    );
    return result.rowCount === 1;
  }

  private async releaseForRetry(event: OutboxEvent, maxAttempts: number): Promise<boolean> {
    const deadLetter = event.attempts >= maxAttempts;
    const delaySeconds = Math.min(300, 2 ** Math.min(event.attempts, 8));
    const result = await this.database.pool.query(
      `UPDATE ${this.outboxTable}
       SET available_at = CASE
             WHEN $3::boolean THEN available_at
             ELSE now() + ($4::int * interval '1 second')
           END,
           lock_token = NULL,
           locked_until = NULL,
           last_error = 'DELIVERY_FAILED',
           dead_lettered_at = CASE WHEN $3::boolean THEN now() ELSE NULL END
       WHERE id = $1 AND lock_token = $2 AND published_at IS NULL
       RETURNING id`,
      [event.id, event.lock_token, deadLetter, delaySeconds],
    );
    return deadLetter && result.rowCount === 1;
  }

  /**
   * Operator visibility: events that exhausted their retry budget and are
   * waiting for investigation. Deliberately excludes acknowledged events.
   */
  async listDeadLetters(limit = 50): Promise<
    Array<{
      eventKey: string;
      eventType: string;
      attempts: number;
      lastError: string | null;
      deadLetteredAt: Date | string;
    }>
  > {
    this.assertPocMode();
    const bounded = Math.max(1, Math.min(200, Math.floor(limit)));
    const result = await this.database.pool.query<{
      event_key: string;
      event_type: string;
      attempts: number;
      last_error: string | null;
      dead_lettered_at: Date | string;
    }>(
      `SELECT event_key, event_type, attempts, last_error, dead_lettered_at
       FROM ${this.outboxTable}
       WHERE dead_lettered_at IS NOT NULL AND published_at IS NULL
       ORDER BY dead_lettered_at
       LIMIT $1`,
      [bounded],
    );
    return result.rows.map((row) => ({
      eventKey: row.event_key,
      eventType: row.event_type,
      attempts: row.attempts,
      lastError: row.last_error,
      deadLetteredAt: row.dead_lettered_at,
    }));
  }

  /**
   * Operator action after the underlying defect is fixed: return a
   * dead-lettered event to the queue with a fresh retry budget.
   *
   * Returns false for an unknown key or for an already-acknowledged event.
   * Replaying an acknowledged event would duplicate a business effect that the
   * consumer has already applied, so that case fails closed.
   */
  async replayDeadLetter(eventKey: string): Promise<boolean> {
    this.assertPocMode();
    const result = await this.database.pool.query(
      `UPDATE ${this.outboxTable}
       SET dead_lettered_at = NULL,
           attempts = 0,
           available_at = now(),
           lock_token = NULL,
           locked_until = NULL,
           last_error = NULL
       WHERE event_key = $1 AND published_at IS NULL AND dead_lettered_at IS NOT NULL
       RETURNING id`,
      [eventKey],
    );
    return result.rowCount === 1;
  }

  /**
   * Retention for the operational queue: acknowledged rows older than the
   * window are removable. Pending and dead-lettered rows are never purged
   * automatically — a dead letter is evidence and needs an explicit operator
   * decision, not silent deletion.
   */
  async purgeAcknowledgedDeliveries(olderThanSeconds: number): Promise<number> {
    this.assertPocMode();
    const seconds = Math.max(0, Math.min(60 * 60 * 24 * 30, Math.floor(olderThanSeconds)));
    const result = await this.database.pool.query(
      `DELETE FROM ${this.outboxTable}
       WHERE published_at IS NOT NULL
         AND dead_lettered_at IS NULL
         AND published_at < now() - ($1::int * interval '1 second')`,
      [seconds],
    );
    return result.rowCount ?? 0;
  }

  /**
   * POC-only durable inbox sink. It demonstrates the worker handoff without
   * pretending that a WebSocket, push provider, or external broker is connected.
   */
  async dispatchToPocInbox(options: { limit?: number; leaseSeconds?: number } = {}) {
    return this.dispatchBatch(async (event) => {
      const result = await this.database.pool.query(
        `INSERT INTO ${this.deliveriesTable}
           (event_key, event_type, aggregate_id, payload)
         VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (event_key) DO UPDATE
         SET event_key = EXCLUDED.event_key
         WHERE ${this.deliveriesTable}.event_type IS NOT DISTINCT FROM EXCLUDED.event_type
           AND ${this.deliveriesTable}.aggregate_id IS NOT DISTINCT FROM EXCLUDED.aggregate_id
           AND ${this.deliveriesTable}.payload IS NOT DISTINCT FROM EXCLUDED.payload
         RETURNING event_key`,
        [event.eventKey, event.eventType, event.aggregateId, JSON.stringify(event.payload)],
      );
      if (result.rowCount !== 1) {
        throw new Error('outbox event key was already delivered with different event data');
      }
    }, options);
  }

  async dispatchBatch(
    handler: DeliveryHandler,
    options: { limit?: number; leaseSeconds?: number; maxAttempts?: number } = {},
  ) {
    this.assertPocMode();
    const limit = Math.max(1, Math.min(100, Math.floor(options.limit ?? 20)));
    const leaseSeconds = Math.max(5, Math.min(300, Math.floor(options.leaseSeconds ?? 30)));
    const maxAttempts = Math.max(1, Math.min(20, Math.floor(options.maxAttempts ?? 8)));
    let claimed = 0;
    let delivered = 0;
    let failed = 0;
    let lostLease = 0;
    let deadLettered = 0;

    // Claim one event immediately before handling it. Claiming a whole batch
    // and then processing sequentially lets later leases expire while those
    // events are still waiting in this worker's local array.
    for (let index = 0; index < limit; index += 1) {
      const [event] = await this.claim(1, leaseSeconds);
      if (!event) break;
      claimed += 1;

      // Confirm this worker still owns the claim before starting any external
      // side effect. A competing worker may have reclaimed an expired lease.
      if (!(await this.renewLease(event, leaseSeconds))) {
        lostLease += 1;
        continue;
      }

      // Keep long-running handlers leased. If the database becomes unavailable,
      // this heartbeat may fail; the conditional acknowledgement below remains
      // authoritative and the consumer must still be idempotent on eventKey.
      let heartbeatInFlight = false;
      const heartbeatIntervalMs = Math.max(1000, Math.floor((leaseSeconds * 1000) / 3));
      const heartbeat = setInterval(() => {
        if (heartbeatInFlight) return;
        heartbeatInFlight = true;
        void this.renewLease(event, leaseSeconds)
          .catch(() => false)
          .finally(() => { heartbeatInFlight = false; });
      }, heartbeatIntervalMs);

      try {
        await handler({
          eventKey: event.event_key,
          eventType: event.event_type,
          aggregateId: event.aggregate_id,
          payload: event.payload,
        });
        if (await this.acknowledge(event)) delivered += 1;
        else lostLease += 1;
      } catch {
        // Persist only a fixed failure code. Handler messages can contain
        // credentials, payload fragments or personal data and are not safe
        // for an operational database column.
        if (await this.releaseForRetry(event, maxAttempts)) deadLettered += 1;
        failed += 1;
      } finally {
        clearInterval(heartbeat);
      }
    }
    return { claimed, delivered, failed, lostLease, deadLettered };
  }
}

import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import type { TxContext } from '../database/database.service';

export interface OutboxEventInput {
  topic: string;
  payload: Record<string, unknown>;
  idempotencyKey: string;
  headers?: Record<string, string>;
}

export type OutboxStatus = 'pending' | 'in_flight' | 'delivered' | 'dead';

export interface OutboxRecord {
  id: string;
  topic: string;
  payload: Record<string, unknown>;
  headers: Record<string, string>;
  idempotencyKey: string;
  status: OutboxStatus;
  attempts: number;
  availableAt: Date;
  lockedBy: string | null;
  lockedAt: Date | null;
  lastError: string | null;
  createdAt: Date;
  deliveredAt: Date | null;
}

interface OutboxRow extends QueryResultRow {
  id: string;
  topic: string;
  payload: Record<string, unknown>;
  headers: Record<string, string>;
  idempotency_key: string;
  status: OutboxStatus;
  attempts: number;
  available_at: Date;
  locked_by: string | null;
  locked_at: Date | null;
  last_error: string | null;
  created_at: Date;
  delivered_at: Date | null;
}

function toRecord(row: OutboxRow): OutboxRecord {
  return {
    id: row.id,
    topic: row.topic,
    payload: row.payload,
    headers: row.headers,
    idempotencyKey: row.idempotency_key,
    status: row.status,
    attempts: row.attempts,
    availableAt: row.available_at,
    lockedBy: row.locked_by,
    lockedAt: row.locked_at,
    lastError: row.last_error,
    createdAt: row.created_at,
    deliveredAt: row.delivered_at,
  };
}

const SELECT_COLUMNS = `id, topic, payload, headers, idempotency_key, status, attempts,
                        available_at, locked_by, locked_at, last_error, created_at, delivered_at`;

export interface ClaimOptions {
  workerId: string;
  limit: number;
  lockSeconds: number;
}

/**
 * Transactional outbox over PostgreSQL.
 *
 * PostgreSQL is the durable source of truth (DEC-043); the queue is a table, so
 * a committed domain write and its event are always in the same transaction.
 * Claiming uses FOR UPDATE SKIP LOCKED so multiple workers never take the same
 * message, and a stale in_flight lock can be reclaimed after lockSeconds.
 */
@Injectable()
export class OutboxService {
  async append(
    tx: TxContext,
    event: OutboxEventInput,
  ): Promise<{ id: string | null; duplicate: boolean }> {
    const inserted = await tx.query<{ id: string }>(
      `INSERT INTO outbox_messages (topic, payload, headers, idempotency_key)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (topic, idempotency_key) DO NOTHING
       RETURNING id`,
      [event.topic, JSON.stringify(event.payload), JSON.stringify(event.headers ?? {}), event.idempotencyKey],
    );
    const id = inserted.rows[0]?.id ?? null;
    return { id, duplicate: id === null };
  }

  async appendMany(tx: TxContext, events: readonly OutboxEventInput[]): Promise<void> {
    for (const event of events) {
      await this.append(tx, event);
    }
  }

  async claimBatch(options: ClaimOptions): Promise<OutboxRecord[]> {
    const { workerId, limit, lockSeconds } = options;
    const result = await this.queryRows(
      `WITH candidate AS (
         SELECT id
           FROM outbox_messages
          WHERE (status = 'pending' AND available_at <= now())
             OR (status = 'in_flight' AND locked_at < now() - make_interval(secs => $3))
          ORDER BY available_at ASC, created_at ASC
          FOR UPDATE SKIP LOCKED
          LIMIT $2
       )
       UPDATE outbox_messages m
          SET status = 'in_flight',
              locked_by = $1,
              locked_at = now(),
              attempts = m.attempts + 1
         FROM candidate c
        WHERE m.id = c.id
        RETURNING ${SELECT_COLUMNS.split(',').map((c) => `m.${c.trim()}`).join(', ')}`,
      [workerId, limit, lockSeconds],
    );
    return result.map(toRecord);
  }

  async markDelivered(id: string): Promise<void> {
    await this.runQuery(
      `UPDATE outbox_messages
          SET status = 'delivered', delivered_at = now(), locked_by = NULL, locked_at = NULL, last_error = NULL
        WHERE id = $1`,
      [id],
    );
  }

  /**
   * Exponential backoff capped at 60s. When the attempt budget is exhausted the
   * message becomes dead rather than looping forever; dead messages are the
   * operator's queue, not a silent drop.
   */
  async markFailed(id: string, error: string, maxAttempts: number): Promise<OutboxRecord | null> {
    const result = await this.queryRows(
      `UPDATE outbox_messages
          SET status = CASE WHEN attempts >= $2 THEN 'dead' ELSE 'pending' END,
              last_error = $3,
              locked_by = NULL,
              locked_at = NULL,
              available_at = CASE
                WHEN attempts >= $2 THEN available_at
                ELSE now() + make_interval(secs => LEAST(power(2, attempts)::int, 60))
              END
        WHERE id = $1
        RETURNING ${SELECT_COLUMNS}`,
      [id, maxAttempts, error.slice(0, 2000)],
    );
    const row = result[0];
    return row === undefined ? null : toRecord(row);
  }

  async findById(id: string): Promise<OutboxRecord | null> {
    const rows = await this.queryRows(`SELECT ${SELECT_COLUMNS} FROM outbox_messages WHERE id = $1`, [id]);
    const row = rows[0];
    return row === undefined ? null : toRecord(row);
  }

  async stats(): Promise<Record<OutboxStatus, number>> {
    const result = await this.queryRows<{ status: OutboxStatus; count: string }>(
      'SELECT status, count(*)::text AS count FROM outbox_messages GROUP BY status',
    );
    const stats: Record<OutboxStatus, number> = { pending: 0, in_flight: 0, delivered: 0, dead: 0 };
    for (const row of result) {
      stats[row.status] = Number(row.count);
    }
    return stats;
  }

  // The outbox owns no transaction of its own: claim/mark run in autocommit so a
  // worker failure never leaves a half-finished transaction holding row locks.
  protected async queryRows<R extends QueryResultRow = OutboxRow>(
    text: string,
    values?: unknown[],
  ): Promise<R[]> {
    const { Pool } = await import('pg');
    void Pool;
    throw new Error('queryRows must be provided by the concrete outbox repository');
  }

  protected async runQuery(_text: string, _values?: unknown[]): Promise<void> {
    throw new Error('runQuery must be provided by the concrete outbox repository');
  }
}

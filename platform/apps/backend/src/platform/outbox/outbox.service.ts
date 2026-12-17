import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService, type TxContext } from '../database/database.service';
import { currentTraceHeaders } from '../http/request-context';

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
  leaseToken: string | null;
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
  lease_token: string | null;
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
    leaseToken: row.lease_token,
    lastError: row.last_error,
    createdAt: row.created_at,
    deliveredAt: row.delivered_at,
  };
}

const SELECT_COLUMNS = `id, topic, payload, headers, idempotency_key, status, attempts,
                        available_at, locked_by, locked_at, lease_token, last_error, created_at, delivered_at`;

const RETURNING_COLUMNS = `m.id, m.topic, m.payload, m.headers, m.idempotency_key, m.status, m.attempts,
                           m.available_at, m.locked_by, m.locked_at, m.lease_token, m.last_error, m.created_at, m.delivered_at`;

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
 * Claiming uses FOR UPDATE SKIP LOCKED so concurrent workers never take the same
 * message, and a stale in_flight lock is reclaimable after lockSeconds.
 */
@Injectable()
export class OutboxService {
  constructor(private readonly database: DatabaseService) {}

  /** Append inside a domain transaction; duplicate (topic, key) is a no-op. */
  async append(
    tx: TxContext,
    event: OutboxEventInput,
  ): Promise<{ id: string | null; duplicate: boolean }> {
    const inserted = await tx.query<{ id: string }>(
      `INSERT INTO outbox_messages (topic, payload, headers, idempotency_key)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (topic, idempotency_key) DO NOTHING
       RETURNING id`,
      [
        event.topic,
        JSON.stringify(event.payload),
        JSON.stringify({ ...(event.headers ?? {}), ...currentTraceHeaders() }),
        event.idempotencyKey,
      ],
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
    const result = await this.database.query<OutboxRow>(
      `WITH candidate AS (
         SELECT id
           FROM outbox_messages
          WHERE (status = 'pending' AND available_at <= now())
             OR (status = 'in_flight' AND locked_at < now() - make_interval(secs => $3::int))
          ORDER BY available_at ASC, created_at ASC
          FOR UPDATE SKIP LOCKED
          LIMIT $2
       )
       UPDATE outbox_messages m
          SET status = 'in_flight',
              locked_by = $1,
              locked_at = now(),
              lease_token = gen_random_uuid(),
              attempts = m.attempts + 1
         FROM candidate c
        WHERE m.id = c.id
        RETURNING ${RETURNING_COLUMNS}`,
      [workerId, limit, lockSeconds],
    );
    return result.rows.map(toRecord);
  }

  /**
   * Extend only the exact claims held by this process. Matching the per-claim
   * token as well as the worker ID prevents an expired claim from renewing a
   * later claim, even if a worker identifier is accidentally reused.
   */
  async extendLocks(
    workerId: string,
    leases: readonly Pick<OutboxRecord, 'id' | 'leaseToken'>[],
  ): Promise<number> {
    const activeLeases = leases.filter(
      (lease): lease is { id: string; leaseToken: string } => lease.leaseToken !== null,
    );
    if (activeLeases.length === 0) return 0;

    const result = await this.database.query(
      `UPDATE outbox_messages AS message
          SET locked_at = now()
         FROM unnest($2::uuid[], $3::uuid[]) AS lease(id, token)
        WHERE message.id = lease.id
          AND message.status = 'in_flight'
          AND message.locked_by = $1
          AND message.lease_token = lease.token`,
      [workerId, activeLeases.map((lease) => lease.id), activeLeases.map((lease) => lease.leaseToken)],
    );
    return result.rowCount ?? 0;
  }

  /** Acknowledgements are accepted only while this exact worker owns the lease. */
  async markDelivered(id: string, workerId: string, leaseToken: string): Promise<boolean> {
    const result = await this.database.query(
      `UPDATE outbox_messages
          SET status = 'delivered',
              delivered_at = now(),
              locked_by = NULL,
              locked_at = NULL,
              lease_token = NULL,
              last_error = NULL
        WHERE id = $1
          AND status = 'in_flight'
          AND locked_by = $2
          AND lease_token = $3`,
      [id, workerId, leaseToken],
    );
    return result.rowCount === 1;
  }

  /**
   * Exponential backoff capped at 60s. When the attempt budget is exhausted the
   * message becomes dead instead of looping forever: dead messages are visible
   * operator work, not a silent drop.
   */
  async markFailed(
    id: string,
    error: string,
    maxAttempts: number,
    workerId: string,
    leaseToken: string,
  ): Promise<OutboxRecord | null> {
    const result = await this.database.query<OutboxRow>(
      `UPDATE outbox_messages
          SET status = CASE WHEN attempts >= $2 THEN 'dead' ELSE 'pending' END,
              last_error = $3,
              locked_by = NULL,
              locked_at = NULL,
              lease_token = NULL,
              available_at = CASE
                WHEN attempts >= $2 THEN available_at
                ELSE now() + make_interval(secs => LEAST(power(2, attempts)::int, 60))
              END
        WHERE id = $1
          AND status = 'in_flight'
          AND locked_by = $4
          AND lease_token = $5
        RETURNING ${SELECT_COLUMNS}`,
      [id, maxAttempts, error.slice(0, 2000), workerId, leaseToken],
    );
    const row = result.rows[0];
    return row === undefined ? null : toRecord(row);
  }

  async findById(id: string): Promise<OutboxRecord | null> {
    const result = await this.database.query<OutboxRow>(
      `SELECT ${SELECT_COLUMNS} FROM outbox_messages WHERE id = $1`,
      [id],
    );
    const row = result.rows[0];
    return row === undefined ? null : toRecord(row);
  }

  async stats(): Promise<Record<OutboxStatus, number>> {
    const result = await this.database.query<{ status: OutboxStatus; count: string }>(
      'SELECT status, count(*)::text AS count FROM outbox_messages GROUP BY status',
    );
    const stats: Record<OutboxStatus, number> = {
      pending: 0,
      in_flight: 0,
      delivered: 0,
      dead: 0,
    };
    for (const row of result.rows) {
      stats[row.status] = Number(row.count);
    }
    return stats;
  }
}

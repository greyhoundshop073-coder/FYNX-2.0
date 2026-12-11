import { Injectable } from '@nestjs/common';
import { DatabaseService, type TxContext } from './database.service';
import { DomainError } from '../errors/domain-error';
import { OutboxService, type OutboxEventInput } from '../outbox/outbox.service';

export interface UnitOfWorkOptions {
  /** The module that owns this transaction; enforced by DatabaseService. */
  module: string;
  /** When present, the request is replay-safe and the response is persisted. */
  idempotencyKey?: string;
  /** Hash of the normalised request body, used to detect key reuse. */
  requestHash?: string;
}

export interface UnitOfWorkOutcome<T> {
  response: T;
  replayed: boolean;
}

export interface TransactionalWork<T> {
  response: T;
  events?: OutboxEventInput[];
}

interface IdempotencyRow {
  request_hash: string;
  status: string;
  response: unknown;
}

/**
 * Owns the write path: one transaction, one module, optionally one idempotency
 * key, and the outbox events produced by that write. State change and event
 * publication therefore commit or roll back together — there is no window in
 * which a committed write has no corresponding event.
 */
@Injectable()
export class UnitOfWork {
  constructor(
    private readonly database: DatabaseService,
    private readonly outbox: OutboxService,
  ) {}

  async run<T>(
    options: UnitOfWorkOptions,
    work: (tx: TxContext) => Promise<TransactionalWork<T>>,
  ): Promise<UnitOfWorkOutcome<T>> {
    return this.database.withTransaction(options.module, async (tx) => {
      const key = options.idempotencyKey;

      if (key === undefined) {
        const { response, events = [] } = await work(tx);
        await this.outbox.appendMany(tx, events);
        return { response, replayed: false };
      }

      const requestHash = options.requestHash ?? '';
      const reserved = await tx.query(
        `INSERT INTO idempotency_keys (scope, key, request_hash, status)
         VALUES ($1, $2, $3, 'in_progress')
         ON CONFLICT (scope, key) DO NOTHING
         RETURNING scope`,
        [options.module, key, requestHash],
      );

      if (reserved.rowCount === 0) {
        // A previous attempt exists. FOR UPDATE waits for a concurrent writer to
        // finish so the caller sees a completed result instead of a phantom.
        const existing = await tx.query<IdempotencyRow>(
          `SELECT request_hash, status, response
             FROM idempotency_keys
            WHERE scope = $1 AND key = $2
            FOR UPDATE`,
          [options.module, key],
        );
        const row = existing.rows[0];
        if (row === undefined) {
          throw new DomainError(
            'CONFLICT',
            'The idempotency reservation disappeared before it could be read. Retry the request.',
            { key },
          );
        }
        if (row.request_hash !== requestHash) {
          throw new DomainError(
            'IDEMPOTENCY_KEY_REUSED',
            'This Idempotency-Key was already used for a different request body.',
            { key },
          );
        }
        if (row.status === 'completed') {
          return { response: row.response as T, replayed: true };
        }
        throw new DomainError(
          'IDEMPOTENCY_IN_PROGRESS',
          'An identical request is still being processed. Retry shortly.',
          { key },
        );
      }

      const { response, events = [] } = await work(tx);
      await this.outbox.appendMany(tx, events);
      await tx.query(
        `UPDATE idempotency_keys
            SET status = 'completed', response = $3, completed_at = now()
          WHERE scope = $1 AND key = $2`,
        [options.module, key, JSON.stringify(response)],
      );
      return { response, replayed: false };
    });
  }
}

import { Logger } from '@nestjs/common';
import { OutboxService, type OutboxRecord } from './outbox.service';

export type OutboxHandler = (event: OutboxRecord) => Promise<void>;

export interface DispatchReport {
  claimed: number;
  delivered: number;
  failed: number;
  retried: number;
  deadLettered: number;
  leaseLost: number;
  leaseRenewalFailures: number;
  durationMs: number;
}

export interface OutboxDispatcherOptions {
  outbox: OutboxService;
  handlers: ReadonlyMap<string, OutboxHandler>;
  /** Unique per running process; never reuse a static worker id across replicas. */
  workerId: string;
  batchSize: number;
  maxAttempts: number;
  lockSeconds: number;
  pollMs: number;
  logger?: Pick<Logger, 'log' | 'warn' | 'error'>;
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const finish = (): void => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    signal.addEventListener('abort', finish, { once: true });
    if (signal.aborted) finish();
  });
}

/**
 * Worker loop. Delivery remains at-least-once, so handlers must be idempotent.
 * The batch lease is extended while handlers run; final acknowledgements are
 * conditional on the same process still owning the message.
 *
 * Each non-empty batch emits one low-cardinality structured summary. It contains
 * counts and duration only: no event IDs, payloads, recipients or raw errors.
 */
export class OutboxDispatcher {
  private readonly logger: Pick<Logger, 'log' | 'warn' | 'error'>;

  constructor(private readonly options: OutboxDispatcherOptions) {
    this.logger = options.logger ?? new Logger(OutboxDispatcher.name);
  }

  async runOnce(): Promise<DispatchReport> {
    const startedAt = Date.now();
    const { outbox, handlers, workerId, batchSize, maxAttempts, lockSeconds } = this.options;
    const claimed = await outbox.claimBatch({ workerId, limit: batchSize, lockSeconds });
    if (claimed.length === 0) {
      return {
        claimed: 0, delivered: 0, failed: 0, retried: 0,
        deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0,
        durationMs: Math.max(0, Date.now() - startedAt),
      };
    }

    let delivered = 0;
    let failed = 0;
    let retried = 0;
    let deadLettered = 0;
    let leaseLost = 0;
    let leaseRenewalFailures = 0;
    let renewalInFlight: Promise<void> | null = null;
    const renewalIntervalMs = Math.max(250, Math.floor((lockSeconds * 1000) / 3));
    const heartbeat = setInterval(() => {
      if (renewalInFlight !== null) return;
      renewalInFlight = outbox
        .extendLocks(workerId, claimed)
        .then((renewedCount) => {
          const missed = Math.max(0, claimed.length - renewedCount);
          if (missed > 0) {
            leaseRenewalFailures += missed;
            this.logger.warn(JSON.stringify({
              event: 'outbox.lease.renewal_partial', workerId,
              requested: claimed.length, renewed: renewedCount, missed,
            }));
          }
        })
        .catch((error: unknown) => {
          leaseRenewalFailures += claimed.length;
          const exceptionType = error instanceof Error ? error.constructor.name : 'UnknownError';
          this.logger.error(JSON.stringify({
            event: 'outbox.lease.renewal_failed', workerId,
            requested: claimed.length, exceptionType,
          }));
        })
        .finally(() => {
          renewalInFlight = null;
        });
    }, renewalIntervalMs);
    heartbeat.unref?.();

    try {
      for (const record of claimed) {
        if (record.leaseToken === null) {
          failed += 1;
          leaseLost += 1;
          this.logger.error(`Outbox message ${record.id} was claimed without a lease token`);
          continue;
        }
        const handler = handlers.get(record.topic);
        if (handler === undefined) {
          const dead = await outbox.markFailed(
            record.id,
            `No handler registered for topic "${record.topic}"`,
            1,
            workerId,
            record.leaseToken,
          );
          if (dead === null) {
            failed += 1;
            leaseLost += 1;
            this.logger.warn(`Outbox message ${record.id} lost its lease before dead-letter acknowledgement`);
          } else {
            failed += 1;
            if (dead.status === 'dead') deadLettered += 1;
            else retried += 1;
            this.logger.error(`Outbox message ${record.id} has no handler for topic ${record.topic}`);
          }
          continue;
        }

        try {
          await handler(record);
          const acknowledged = await outbox.markDelivered(record.id, workerId, record.leaseToken);
          if (acknowledged) {
            delivered += 1;
          } else {
            failed += 1;
            leaseLost += 1;
            this.logger.warn(
              `Outbox message ${record.id} completed after worker ${workerId} lost its lease; retry relies on consumer deduplication`,
            );
          }
        } catch (error) {
          // Downstream error messages can contain customer data or credentials.
          // Persist/log only the exception class and correlation-safe message id.
          const exceptionType = error instanceof Error ? error.constructor.name : 'UnknownError';
          const safeFailure = `Consumer handler failed (${exceptionType})`;
          const updated = await outbox.markFailed(record.id, safeFailure, maxAttempts, workerId, record.leaseToken);
          if (updated === null) {
            failed += 1;
            leaseLost += 1;
            this.logger.warn(`Outbox message ${record.id} failed after worker ${workerId} lost its lease`);
          } else {
            failed += 1;
            if (updated.status === 'dead') deadLettered += 1;
            else retried += 1;
            this.logger.warn(
              `Outbox message ${record.id} failed (attempt ${record.attempts}/${maxAttempts}, status ${updated.status}, error ${exceptionType})`,
            );
          }
        }
      }
    } finally {
      clearInterval(heartbeat);
      // Wait for an already-running renewal rather than starting an overlapping
      // update after the batch has finished.
      if (renewalInFlight !== null) await renewalInFlight;
    }

    const report: DispatchReport = {
      claimed: claimed.length,
      delivered,
      failed,
      retried,
      deadLettered,
      leaseLost,
      leaseRenewalFailures,
      durationMs: Math.max(0, Date.now() - startedAt),
    };
    this.logger.log(JSON.stringify({ event: 'outbox.batch.completed', workerId, ...report }));
    return report;
  }

  /** Runs until the signal aborts; returns after the in-flight batch completes. */
  async start(signal: AbortSignal): Promise<void> {
    this.logger.log(`Outbox dispatcher started as ${this.options.workerId}`);
    while (!signal.aborted) {
      try {
        const report = await this.runOnce();
        if (report.claimed === 0) await delay(this.options.pollMs, signal);
      } catch (error) {
        const exceptionType = error instanceof Error ? error.constructor.name : 'UnknownError';
        this.logger.error(JSON.stringify({ event: 'outbox.dispatch_loop.failed', exceptionType }));
        await delay(this.options.pollMs, signal);
      }
    }
    this.logger.log('Outbox dispatcher stopped');
  }
}

import { Logger } from '@nestjs/common';
import { OutboxService, type OutboxRecord } from './outbox.service';

export type OutboxHandler = (event: OutboxRecord) => Promise<void>;

export interface DispatchReport {
  claimed: number;
  delivered: number;
  failed: number;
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
  });
}

/**
 * Worker loop. Delivery remains at-least-once, so handlers must be idempotent.
 * The batch lease is extended while handlers run; final acknowledgements are
 * conditional on the same process still owning the message.
 */
export class OutboxDispatcher {
  private readonly logger: Pick<Logger, 'log' | 'warn' | 'error'>;

  constructor(private readonly options: OutboxDispatcherOptions) {
    this.logger = options.logger ?? new Logger(OutboxDispatcher.name);
  }

  async runOnce(): Promise<DispatchReport> {
    const { outbox, handlers, workerId, batchSize, maxAttempts, lockSeconds } = this.options;
    const claimed = await outbox.claimBatch({ workerId, limit: batchSize, lockSeconds });
    if (claimed.length === 0) return { claimed: 0, delivered: 0, failed: 0 };

    let delivered = 0;
    let failed = 0;
    let renewalInFlight = false;
    const renewalIntervalMs = Math.max(250, Math.floor((lockSeconds * 1000) / 3));
    const heartbeat = setInterval(() => {
      if (renewalInFlight) return;
      renewalInFlight = true;
      void outbox.extendLocks(workerId)
        .catch((error: unknown) => {
          this.logger.error(
            `Outbox lease renewal failed for worker ${workerId}: ${error instanceof Error ? error.message : String(error)}`,
          );
        })
        .finally(() => {
          renewalInFlight = false;
        });
    }, renewalIntervalMs);
    heartbeat.unref?.();

    try {
      for (const record of claimed) {
        const handler = handlers.get(record.topic);
        if (handler === undefined) {
          const dead = await outbox.markFailed(
            record.id,
            `No handler registered for topic "${record.topic}"`,
            1,
            workerId,
          );
          if (dead === null) {
            this.logger.warn(`Outbox message ${record.id} lost its lease before dead-letter acknowledgement`);
          } else {
            failed += 1;
            this.logger.error(`Outbox message ${record.id} has no handler for topic ${record.topic}`);
          }
          continue;
        }

        try {
          await handler(record);
          const acknowledged = await outbox.markDelivered(record.id, workerId);
          if (acknowledged) {
            delivered += 1;
          } else {
            failed += 1;
            this.logger.warn(
              `Outbox message ${record.id} completed after worker ${workerId} lost its lease; retry relies on consumer deduplication`,
            );
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          const updated = await outbox.markFailed(record.id, message, maxAttempts, workerId);
          if (updated === null) {
            failed += 1;
            this.logger.warn(`Outbox message ${record.id} failed after worker ${workerId} lost its lease`);
          } else {
            failed += 1;
            this.logger.warn(
              `Outbox message ${record.id} failed (attempt ${record.attempts}/${maxAttempts}, status ${updated.status}): ${message}`,
            );
          }
        }
      }
    } finally {
      clearInterval(heartbeat);
      if (renewalInFlight) {
        // A final best-effort renewal is harmless if every row was already acked.
        await outbox.extendLocks(workerId).catch((error: unknown) => {
          this.logger.error(
            `Final outbox lease renewal failed for worker ${workerId}: ${error instanceof Error ? error.message : String(error)}`,
          );
        });
      }
    }

    return { claimed: claimed.length, delivered, failed };
  }

  /** Runs until the signal aborts; returns after the in-flight batch completes. */
  async start(signal: AbortSignal): Promise<void> {
    this.logger.log(`Outbox dispatcher started as ${this.options.workerId}`);
    while (!signal.aborted) {
      try {
        const report = await this.runOnce();
        if (report.claimed === 0) await delay(this.options.pollMs, signal);
      } catch (error) {
        this.logger.error(
          `Outbox dispatch loop error: ${error instanceof Error ? error.message : String(error)}`,
        );
        await delay(this.options.pollMs, signal);
      }
    }
    this.logger.log('Outbox dispatcher stopped');
  }
}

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
  workerId: string;
  batchSize: number;
  maxAttempts: number;
  lockSeconds: number;
  pollMs: number;
  logger?: Pick<Logger, 'log' | 'warn' | 'error'>;
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise<void>((resolve) => {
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
 * Worker loop. Delivery is at-least-once by design; handlers must therefore be
 * idempotent (see the processed_events consumer in handlers/index.ts).
 */
export class OutboxDispatcher {
  private readonly logger: Pick<Logger, 'log' | 'warn' | 'error'>;

  constructor(private readonly options: OutboxDispatcherOptions) {
    this.logger = options.logger ?? new Logger(OutboxDispatcher.name);
  }

  async runOnce(): Promise<DispatchReport> {
    const { outbox, handlers, workerId, batchSize, maxAttempts, lockSeconds } = this.options;
    const claimed = await outbox.claimBatch({ workerId, limit: batchSize, lockSeconds });
    let delivered = 0;
    let failed = 0;

    for (const record of claimed) {
      const handler = handlers.get(record.topic);
      if (handler === undefined) {
        // An unhandled topic is a deployment/configuration defect, not a
        // transient failure: retrying forever would hide it.
        if (record.leaseToken === null) {
          failed += 1;
          this.logger.error(`Outbox message ${record.id} was claimed without a lease token`);
          continue;
        }
        const updated = await outbox.markFailed(record.id, record.leaseToken, `No handler registered for topic "${record.topic}"`, 1);
        failed += 1;
        if (updated === null) this.logger.warn(`Outbox message ${record.id} lost its lease before dead-lettering`);
        this.logger.error(`Outbox message ${record.id} has no handler for topic ${record.topic}`);
        continue;
      }
      if (record.leaseToken === null) {
        failed += 1;
        this.logger.error(`Outbox message ${record.id} was claimed without a lease token`);
        continue;
      }
      try {
        await handler(record);
        const acknowledged = await outbox.markDelivered(record.id, record.leaseToken);
        if (acknowledged) delivered += 1;
        else {
          failed += 1;
          this.logger.warn(`Outbox message ${record.id} completed after its lease was lost; newer claim remains authoritative`);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const updated = await outbox.markFailed(record.id, record.leaseToken, message, maxAttempts);
        failed += 1;
        if (updated === null) {
          this.logger.warn(`Outbox message ${record.id} failed after its lease was lost; newer claim remains authoritative`);
          continue;
        }
        this.logger.warn(
          `Outbox message ${record.id} failed (attempt ${record.attempts}/${maxAttempts}, status ${updated?.status ?? 'unknown'}): ${message}`,
        );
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

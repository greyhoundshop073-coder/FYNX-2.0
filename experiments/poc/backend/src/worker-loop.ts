/**
 * Recovery-aware driver for the durable outbox worker.
 *
 * FYNX-P0-005 defect: the previous worker loop awaited one dispatch call and
 * let any rejection escape `main()`. A transient database restart, a dropped
 * connection or a pool timeout therefore terminated the worker process and
 * stopped all background delivery until a human restarted it, while the
 * claimed outbox rows waited for their leases to expire.
 *
 * This loop keeps the worker alive across transient failures, retries with
 * capped exponential backoff, never surfaces raw driver/handler text (it can
 * embed credentials, connection strings or payload fragments) and always
 * drains the in-flight batch before it returns after a shutdown request.
 */

export const DISPATCH_FAILURE_CODE = 'OUTBOX_DISPATCH_FAILED';

export type OutboxDispatchResult = { claimed: number };

export type OutboxWorkerLoopOptions = {
  dispatch: () => Promise<OutboxDispatchResult>;
  shouldStop: () => boolean;
  onResult?: (result: OutboxDispatchResult) => void;
  onFailure?: (code: string, consecutiveFailures: number) => void;
  sleep?: (ms: number) => Promise<void>;
  idleDelayMs?: number;
  initialBackoffMs?: number;
  maxBackoffMs?: number;
};

export type OutboxWorkerLoopStats = {
  iterations: number;
  idleIterations: number;
  dispatchedBatches: number;
  failures: number;
  maxConsecutiveFailures: number;
};

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** 1s, 2s, 4s ... capped, so a long outage never becomes a tight retry loop. */
export function backoffDelay(
  consecutiveFailures: number,
  initialBackoffMs: number,
  maxBackoffMs: number,
): number {
  if (consecutiveFailures < 1) return initialBackoffMs;
  const exponent = Math.min(consecutiveFailures - 1, 16);
  return Math.min(maxBackoffMs, initialBackoffMs * 2 ** exponent);
}

export async function runOutboxWorkerLoop(
  options: OutboxWorkerLoopOptions,
): Promise<OutboxWorkerLoopStats> {
  const sleep = options.sleep ?? defaultSleep;
  const idleDelayMs = Math.max(1, Math.floor(options.idleDelayMs ?? 500));
  const initialBackoffMs = Math.max(1, Math.floor(options.initialBackoffMs ?? 1_000));
  const maxBackoffMs = Math.max(initialBackoffMs, Math.floor(options.maxBackoffMs ?? 30_000));

  const stats: OutboxWorkerLoopStats = {
    iterations: 0,
    idleIterations: 0,
    dispatchedBatches: 0,
    failures: 0,
    maxConsecutiveFailures: 0,
  };
  let consecutiveFailures = 0;

  while (!options.shouldStop()) {
    stats.iterations += 1;
    try {
      const result = await options.dispatch();
      if (!result || !Number.isInteger(result.claimed) || result.claimed < 0) {
        throw new Error('invalid dispatch result');
      }
      consecutiveFailures = 0;
      stats.dispatchedBatches += 1;
      options.onResult?.(result);
      if (result.claimed === 0) {
        stats.idleIterations += 1;
        await sleep(idleDelayMs);
      }
    } catch {
      // The caught value is intentionally discarded: driver and handler
      // messages are not safe to log or persist.
      consecutiveFailures += 1;
      stats.failures += 1;
      stats.maxConsecutiveFailures = Math.max(stats.maxConsecutiveFailures, consecutiveFailures);
      options.onFailure?.(DISPATCH_FAILURE_CODE, consecutiveFailures);
      await sleep(backoffDelay(consecutiveFailures, initialBackoffMs, maxBackoffMs));
    }
  }

  return stats;
}

import { backoffDelay, DISPATCH_FAILURE_CODE, runOutboxWorkerLoop } from '../src/worker-loop';

/**
 * FYNX-P0-005 regression: background worker recovery.
 *
 * Defect: the worker called the dispatcher once and let a rejection escape
 * main(), so a transient database failure killed background delivery until a
 * human restarted the process.
 */
describe('outbox worker recovery loop', () => {
  it('survives transient dispatch failures, backs off and keeps delivering', async () => {
    let attempts = 0;
    let stop = false;
    const sleeps: number[] = [];
    const failures: Array<{ code: string; consecutive: number }> = [];

    const stats = await runOutboxWorkerLoop({
      dispatch: async () => {
        attempts += 1;
        if (attempts <= 2) {
          throw new Error('connection terminated unexpectedly: password=super-secret');
        }
        stop = true;
        return { claimed: 3 };
      },
      shouldStop: () => stop,
      sleep: async (ms) => { sleeps.push(ms); },
      onFailure: (code, consecutive) => failures.push({ code, consecutive }),
    });

    // The loop never propagated the failure; it retried and then delivered.
    expect(attempts).toBe(3);
    expect(stats.failures).toBe(2);
    expect(stats.dispatchedBatches).toBe(1);
    expect(stats.maxConsecutiveFailures).toBe(2);
    expect(failures).toEqual([
      { code: DISPATCH_FAILURE_CODE, consecutive: 1 },
      { code: DISPATCH_FAILURE_CODE, consecutive: 2 },
    ]);
    // Exponential backoff between the attempts, not a tight retry spin.
    expect(sleeps).toEqual([
      backoffDelay(1, 1_000, 30_000),
      backoffDelay(2, 1_000, 30_000),
    ]);
    expect(sleeps[0]).toBe(1_000);
    expect(sleeps[1]).toBe(2_000);
  });

  it('never exposes driver or handler text to the failure channel', async () => {
    const reported: string[] = [];
    let attempts = 0;
    let stop = false;

    await runOutboxWorkerLoop({
      dispatch: async () => {
        attempts += 1;
        if (attempts === 1) throw new Error('postgres://fynx:hunter2@10.0.0.5:5432/poc payload leaked');
        stop = true;
        return { claimed: 0 };
      },
      shouldStop: () => stop,
      sleep: async () => {},
      onFailure: (code) => reported.push(code),
    });

    expect(reported).toEqual([DISPATCH_FAILURE_CODE]);
    expect(JSON.stringify(reported)).not.toContain('hunter2');
    expect(JSON.stringify(reported)).not.toContain('payload leaked');
  });

  it('drains the in-flight batch before returning after a shutdown request', async () => {
    let stop = false;
    let batchCompleted = false;

    const stats = await runOutboxWorkerLoop({
      dispatch: async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        batchCompleted = true;
        stop = true; // SIGTERM arrives while the batch is in flight
        return { claimed: 2 };
      },
      shouldStop: () => stop,
      sleep: async () => {},
    });

    expect(batchCompleted).toBe(true);
    expect(stats.dispatchedBatches).toBe(1);
    expect(stats.iterations).toBe(1);
  });

  it('waits on the idle delay instead of spinning on an empty outbox', async () => {
    let stop = false;
    const sleeps: number[] = [];

    const stats = await runOutboxWorkerLoop({
      dispatch: async () => {
        if (stats_ref() > 2) stop = true;
        return { claimed: 0 };
      },
      shouldStop: () => stop,
      sleep: async (ms) => { sleeps.push(ms); },
      idleDelayMs: 250,
    });

    function stats_ref() { return sleeps.length; }

    expect(stats.idleIterations).toBeGreaterThan(0);
    expect(sleeps.every((ms) => ms === 250)).toBe(true);
  });

  it('treats a malformed dispatch result as a retryable failure', async () => {
    let stop = false;
    const reported: string[] = [];

    const stats = await runOutboxWorkerLoop({
      dispatch: async () => {
        stop = true;
        return { claimed: Number.NaN } as unknown as { claimed: number };
      },
      shouldStop: () => stop,
      sleep: async () => {},
      onFailure: (code) => reported.push(code),
    });

    expect(reported).toEqual([DISPATCH_FAILURE_CODE]);
    expect(stats.dispatchedBatches).toBe(0);
  });

  it('caps the backoff so a long outage does not overflow', () => {
    expect(backoffDelay(1, 1_000, 30_000)).toBe(1_000);
    expect(backoffDelay(5, 1_000, 30_000)).toBe(16_000);
    expect(backoffDelay(50, 1_000, 30_000)).toBe(30_000);
  });
});

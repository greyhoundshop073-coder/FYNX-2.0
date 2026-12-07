/**
 * Two-phase worker shutdown controller.
 *
 * Phase 1: the first signal asks the loop to stop claiming work and drain the
 *          event it already owns, so a lease is released deliberately instead
 *          of being left to expire.
 * Phase 2: a second signal, or the drain deadline, forces exit. Without this,
 *          a wedged handler would sit until the orchestrator sends SIGKILL.
 *
 * Extracted from the worker entry point so the behaviour is unit-testable
 * without spawning a process.
 */
export type ShutdownController = {
  requestStop(signal: string): void;
  isStopping(): boolean;
};

export type ShutdownOptions = {
  deadlineMs: number;
  onForceExit: (reason: string) => void;
  log?: (line: string) => void;
  /** Injectable timer so tests do not wait on real time. */
  schedule?: (callback: () => void, ms: number) => { unref?: () => void };
};

export function createShutdownController(options: ShutdownOptions): ShutdownController {
  const log = options.log ?? (() => undefined);
  const schedule =
    options.schedule ??
    ((callback: () => void, ms: number) => {
      const timer = setTimeout(callback, ms);
      timer.unref?.();
      return timer;
    });

  let stopping = false;

  return {
    isStopping: () => stopping,
    requestStop(signal: string) {
      if (stopping) {
        log(`received ${signal} while draining; exiting immediately`);
        options.onForceExit('second_signal');
        return;
      }
      stopping = true;
      log(`received ${signal}; draining in-flight batch`);
      schedule(() => {
        log(`shutdown deadline ${options.deadlineMs}ms exceeded; exiting`);
        options.onForceExit('deadline_exceeded');
      }, options.deadlineMs);
    },
  };
}

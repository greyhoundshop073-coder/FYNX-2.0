import { useCallback, useEffect, useRef, useState } from 'react';
import { checkBackendHealth, resolveApiBaseUrl, type HealthResult } from '../api/health';

export type HealthView = { readonly phase: 'idle' } | { readonly phase: 'loading' } | HealthResult;

export interface UseHealthCheckOptions {
  /** Start the round trip as soon as the screen mounts. */
  readonly autoStart?: boolean;
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
}

export interface HealthCheckHandle {
  readonly state: HealthView;
  readonly baseUrl: string;
  /** Real retry: performs the round trip again. Safe to call while loading. */
  readonly retry: () => void;
}

/**
 * Owns the health round trip so a screen only has to render `state` and wire
 * `retry` to a visible control. The hook never surfaces a rejection: every
 * outcome becomes `ok`, `error` or `offline`.
 */
export function useHealthCheck(options: UseHealthCheckOptions = {}): HealthCheckHandle {
  const { autoStart = true, baseUrl: explicitBaseUrl, timeoutMs } = options;
  const baseUrl = resolveApiBaseUrl(explicitBaseUrl);
  const [state, setState] = useState<HealthView>({ phase: 'idle' });
  const mounted = useRef(true);
  const inFlight = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const retry = useCallback(() => {
    if (inFlight.current) {
      return;
    }
    inFlight.current = true;
    setState({ phase: 'loading' });
    void checkBackendHealth({ baseUrl, ...(timeoutMs === undefined ? {} : { timeoutMs }) }).then(
      (result) => {
        inFlight.current = false;
        if (mounted.current) {
          setState(result);
        }
      },
    );
  }, [baseUrl, timeoutMs]);

  useEffect(() => {
    if (autoStart) {
      retry();
    }
  }, [autoStart, retry]);

  return { state, baseUrl, retry };
}

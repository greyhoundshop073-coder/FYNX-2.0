import { describe, expect, it } from 'vitest';
import { checkBackendHealth } from '../src/api/health';

/**
 * Live evidence for requirement 5: the mobile client itself, using the real
 * `fetch`, must complete the round trip against a running API and a running
 * PostgreSQL. Set FYNX_LIVE_API_BASE_URL to enable it (CI starts the backend
 * against the PostgreSQL service container and runs this file). Without the
 * variable the file reports skipped, so a local run never fakes a pass.
 */
const scope = globalThis as {
  process?: { env?: Record<string, string | undefined> };
};
const liveBaseUrl = scope.process?.env?.FYNX_LIVE_API_BASE_URL;

describe.skipIf(liveBaseUrl === undefined)('live mobile → backend round trip', () => {
  it('reports ok with real PostgreSQL readiness from the running API', async () => {
    const result = await checkBackendHealth({
      baseUrl: liveBaseUrl,
      timeoutMs: 10_000,
    });

    expect(result.phase).toBe('ok');
    if (result.phase === 'ok') {
      expect(result.snapshot.service).toBeTruthy();
      expect(result.snapshot.databaseLatencyMs).toBeGreaterThanOrEqual(0);
      expect(result.snapshot.latencyMs).toBeGreaterThan(0);
      // Printed so CI logs carry the actual measured round trip.
      console.log(
        `live round trip: ${result.snapshot.baseUrl} service=${result.snapshot.service} ` +
          `total=${result.snapshot.latencyMs}ms db=${result.snapshot.databaseLatencyMs}ms ` +
          `pg=${result.snapshot.databaseServerVersion ?? 'unknown'}`,
      );
    }
  });
});

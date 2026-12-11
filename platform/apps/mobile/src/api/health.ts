/**
 * Backend health client.
 *
 * The shell must prove a real round trip to the API, not a simulated one, so
 * this module calls the running backend's `/health` (liveness) and
 * `/health/ready` (PostgreSQL readiness) endpoints and classifies every outcome
 * into exactly one state: `ok`, `error` or `offline`. It never throws, so a
 * screen can always render an honest state instead of crashing.
 *
 * Contract: the backend wraps every success payload in the documented envelope
 *
 *     { "data": { ... }, "meta": { "requestId": "...", "apiVersion": "1" } }
 *
 * (see `platform/apps/backend/src/platform/http/response.envelope.ts`) and every
 * failure in `{ "error": { "code", "message", "requestId" } }`. This client
 * unwraps and validates that envelope. Reading health fields from the response
 * root is what previously broke the live mobile → API → PostgreSQL round trip,
 * so a root-shaped payload is rejected with an explicit reason instead of being
 * silently accepted.
 */
export type HealthPhase = 'idle' | 'loading' | 'ok' | 'error' | 'offline';

export interface HealthSnapshot {
  readonly baseUrl: string;
  readonly checkedAt: string;
  /** Total time for liveness + readiness. */
  readonly latencyMs: number;
  readonly service: string;
  readonly uptimeSeconds: number;
  readonly readinessLatencyMs: number;
  readonly databaseLatencyMs: number;
  readonly databaseServerVersion: string | null;
  /** `meta.apiVersion` echoed by the API, so a contract drift is visible. */
  readonly apiVersion: string;
  /** `meta.requestId` of the liveness response, for log correlation. */
  readonly requestId: string | null;
}

export interface HealthFailure {
  readonly phase: 'error' | 'offline';
  readonly message: string;
  readonly baseUrl: string;
  readonly checkedAt: string;
}

export type HealthResult =
  | { readonly phase: 'ok'; readonly snapshot: HealthSnapshot }
  | HealthFailure;

export interface FetchHealthOptions {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
  readonly now?: () => number;
}

export const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1';
export const apiBaseUrlEnvVar = 'EXPO_PUBLIC_API_BASE_URL';
export const DEFAULT_TIMEOUT_MS = 4000;
/** The only API version this client understands; `meta.apiVersion` must match. */
export const EXPECTED_API_VERSION = '1';

function readEnvValue(): string | undefined {
  const scope = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return scope.process?.env?.[apiBaseUrlEnvVar];
}

/**
 * Resolve the API base URL from `EXPO_PUBLIC_API_BASE_URL`, falling back to the
 * local development backend. Only http/https is accepted, so a malformed value
 * can never turn into a request to an unexpected origin.
 */
export function resolveApiBaseUrl(candidate?: string): string {
  const raw = (candidate ?? readEnvValue() ?? '').trim();
  if (raw === '') {
    return DEFAULT_API_BASE_URL;
  }
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return DEFAULT_API_BASE_URL;
    }
    const path = url.pathname.replace(/\/+$/u, '');
    return `${url.origin}${path}`;
  } catch {
    return DEFAULT_API_BASE_URL;
  }
}

interface RawResponse {
  readonly ok: boolean;
  readonly status: number;
  readonly body: unknown;
}

class TimeoutError extends Error {}

async function requestJson(
  fetchImpl: typeof fetch,
  url: string,
  timeoutMs: number,
): Promise<RawResponse> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { accept: 'application/json' },
      signal: controller.signal,
    });
    const text = await response.text();
    let body: unknown = null;
    if (text !== '') {
      try {
        body = JSON.parse(text) as unknown;
      } catch {
        body = text;
      }
    }
    return { ok: response.ok, status: response.status, body };
  } catch (error) {
    if (timedOut) {
      throw new TimeoutError(`No response within ${timeoutMs}ms.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

function failure(
  phase: 'error' | 'offline',
  message: string,
  baseUrl: string,
  checkedAt: string,
): HealthFailure {
  return { phase, message, baseUrl, checkedAt };
}

interface SuccessEnvelope {
  readonly data: Record<string, unknown>;
  readonly apiVersion: string;
  readonly requestId: string | null;
}

type UnwrappedEnvelope =
  | { readonly ok: true; readonly envelope: SuccessEnvelope }
  | { readonly ok: false; readonly reason: string };

/**
 * Validate the documented `{ data, meta }` envelope. The failure reasons name
 * the rejected field only; they never echo response bodies or credentials.
 */
export function unwrapSuccessEnvelope(body: unknown): UnwrappedEnvelope {
  const root = asRecord(body);
  if (root === null) {
    return { ok: false, reason: 'the response body is not a JSON object' };
  }
  if (!('data' in root)) {
    return {
      ok: false,
      reason: 'the response has no "data" field; the API returns { data, meta }',
    };
  }
  const data = asRecord(root.data);
  if (data === null) {
    return { ok: false, reason: 'the "data" field is not an object' };
  }
  const meta = asRecord(root.meta);
  if (meta === null) {
    return { ok: false, reason: 'the response has no "meta" object' };
  }
  const apiVersion = readString(meta.apiVersion);
  if (apiVersion === null) {
    return { ok: false, reason: 'the "meta.apiVersion" field is missing' };
  }
  if (apiVersion !== EXPECTED_API_VERSION) {
    return {
      ok: false,
      reason: `the API version is "${apiVersion}", expected "${EXPECTED_API_VERSION}"`,
    };
  }
  return {
    ok: true,
    envelope: { data, apiVersion, requestId: readString(meta.requestId) },
  };
}

interface ApiErrorBody {
  readonly code: string | null;
  readonly message: string | null;
}

/** Read `{ error: { code, message } }` so a failure can be reported precisely. */
export function readErrorEnvelope(body: unknown): ApiErrorBody {
  const error = asRecord(asRecord(body)?.error);
  return { code: readString(error?.code), message: readString(error?.message) };
}

function describeHttpFailure(status: number, body: unknown): string {
  const { code, message } = readErrorEnvelope(body);
  const parts = [`HTTP ${status}`];
  if (code !== null) {
    parts.push(code);
  }
  const suffix = parts.join(', ');
  return message === null ? `(${suffix})` : `(${suffix}: ${message})`;
}

/**
 * Perform the round trip: liveness, then PostgreSQL readiness. Readiness is part
 * of the check because an API that answers while its database is down is not a
 * usable backend, and reporting it as healthy would be misleading.
 */
export async function checkBackendHealth(options: FetchHealthOptions = {}): Promise<HealthResult> {
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const now = options.now ?? (() => Date.now());
  const startedAt = now();
  const checkedAt = new Date(startedAt).toISOString();

  if (typeof fetchImpl !== 'function') {
    return failure('error', 'This runtime provides no fetch implementation.', baseUrl, checkedAt);
  }

  let liveness: RawResponse;
  try {
    liveness = await requestJson(fetchImpl, `${baseUrl}/health`, timeoutMs);
  } catch (error) {
    if (error instanceof TimeoutError) {
      return failure('error', `Health check timed out: ${error.message}`, baseUrl, checkedAt);
    }
    return failure(
      'offline',
      `Could not reach the backend at ${baseUrl}. Is the API running?`,
      baseUrl,
      checkedAt,
    );
  }

  if (!liveness.ok) {
    return failure(
      'error',
      `The API answered ${describeHttpFailure(liveness.status, liveness.body)} at /health.`,
      baseUrl,
      checkedAt,
    );
  }

  const livenessEnvelope = unwrapSuccessEnvelope(liveness.body);
  if (!livenessEnvelope.ok) {
    return failure(
      'error',
      `The /health response did not match the API contract: ${livenessEnvelope.reason}.`,
      baseUrl,
      checkedAt,
    );
  }

  const livenessData = livenessEnvelope.envelope.data;
  const service = readString(livenessData.service);
  const uptimeSeconds = readNumber(livenessData.uptimeSeconds);
  if (livenessData.status !== 'ok' || service === null || uptimeSeconds === null) {
    return failure(
      'error',
      'The /health response did not match the API contract: "data" must contain ' +
        'status "ok", a service name and uptimeSeconds.',
      baseUrl,
      checkedAt,
    );
  }

  const readinessStartedAt = now();
  let readiness: RawResponse;
  try {
    readiness = await requestJson(fetchImpl, `${baseUrl}/health/ready`, timeoutMs);
  } catch (error) {
    if (error instanceof TimeoutError) {
      return failure('error', `Readiness check timed out: ${error.message}`, baseUrl, checkedAt);
    }
    return failure(
      'error',
      'The API is reachable but the readiness check failed, so PostgreSQL state is unknown.',
      baseUrl,
      checkedAt,
    );
  }
  const readinessLatencyMs = now() - readinessStartedAt;

  if (!readiness.ok) {
    return failure(
      'error',
      `The API is reachable but PostgreSQL is not ready ` +
        `${describeHttpFailure(readiness.status, readiness.body)}.`,
      baseUrl,
      checkedAt,
    );
  }

  const readinessEnvelope = unwrapSuccessEnvelope(readiness.body);
  if (!readinessEnvelope.ok) {
    return failure(
      'error',
      `The /health/ready response did not match the API contract: ${readinessEnvelope.reason}.`,
      baseUrl,
      checkedAt,
    );
  }

  const readinessData = readinessEnvelope.envelope.data;
  const database = asRecord(asRecord(readinessData.checks)?.database);
  const databaseLatencyMs = readNumber(database?.latencyMs);
  if (readinessData.status !== 'ready' || database?.ok !== true || databaseLatencyMs === null) {
    return failure(
      'error',
      'The /health/ready response did not match the API contract: "data" must contain ' +
        'status "ready" and checks.database with ok true and latencyMs.',
      baseUrl,
      checkedAt,
    );
  }

  return {
    phase: 'ok',
    snapshot: {
      baseUrl,
      checkedAt,
      latencyMs: now() - startedAt,
      service,
      uptimeSeconds,
      readinessLatencyMs,
      databaseLatencyMs,
      databaseServerVersion: readString(database?.serverVersion),
      apiVersion: livenessEnvelope.envelope.apiVersion,
      requestId: livenessEnvelope.envelope.requestId,
    },
  };
}

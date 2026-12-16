import { AsyncLocalStorage } from 'node:async_hooks';
import { randomBytes, randomUUID } from 'node:crypto';

export interface TraceContext {
  readonly traceId: string;
  readonly spanId: string;
  readonly parentSpanId: string | null;
  readonly traceFlags: string;
}

export interface RequestContext {
  readonly requestId: string;
  readonly startedAt: number;
  readonly trace?: TraceContext;
}

const storage = new AsyncLocalStorage<RequestContext>();
const TRACEPARENT_PATTERN = /^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/i;

function randomHex(bytes: number): string {
  let value = '';
  do {
    value = randomBytes(bytes).toString('hex');
  } while (/^0+$/.test(value));
  return value;
}

function newSpanId(): string {
  return randomHex(8);
}

/**
 * Accept only the W3C traceparent v00 form with non-zero trace/span IDs.
 * Invalid or future-version input starts a new server-owned trace instead of
 * allowing arbitrary header content into logs or durable outbox metadata.
 */
export function createTraceContext(header: string | string[] | undefined): TraceContext {
  const candidate = Array.isArray(header) ? (header.length === 1 ? header[0] : undefined) : header;
  const match = typeof candidate === 'string' ? TRACEPARENT_PATTERN.exec(candidate.trim()) : null;
  const traceId = match?.[1]?.toLowerCase();
  const parentSpanId = match?.[2]?.toLowerCase();
  const rawFlags = match?.[3];

  if (traceId && parentSpanId && rawFlags && !/^0+$/.test(traceId) && !/^0+$/.test(parentSpanId)) {
    // W3C v00 currently defines only the sampled bit. Ignore reserved bits.
    const sampled = (Number.parseInt(rawFlags, 16) & 0x01) === 0x01;
    return {
      traceId,
      spanId: newSpanId(),
      parentSpanId,
      traceFlags: sampled ? '01' : '00',
    };
  }

  return {
    traceId: randomHex(16),
    spanId: newSpanId(),
    parentSpanId: null,
    traceFlags: '00',
  };
}

export function createChildTraceContext(parent: TraceContext): TraceContext {
  return {
    traceId: parent.traceId,
    spanId: newSpanId(),
    parentSpanId: parent.spanId,
    traceFlags: parent.traceFlags,
  };
}

export function formatTraceParent(context: TraceContext): string {
  return `00-${context.traceId}-${context.spanId}-${context.traceFlags}`;
}

export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn);
}

export function currentRequestContext(): RequestContext | undefined {
  return storage.getStore();
}

export function currentRequestId(): string {
  return storage.getStore()?.requestId ?? 'unbound';
}

export function currentTraceContext(): TraceContext | undefined {
  return storage.getStore()?.trace;
}

export function currentTraceId(): string | undefined {
  return storage.getStore()?.trace?.traceId;
}

/** Server-generated context headers carried by the transactional outbox. */
export function currentTraceHeaders(): Record<string, string> {
  const context = storage.getStore();
  if (!context) return {};

  const headers: Record<string, string> = {};
  if (context.trace) headers.traceparent = formatTraceParent(createChildTraceContext(context.trace));
  if (context.requestId !== 'unbound') headers['x-fynx-request-id'] = context.requestId;
  return headers;
}

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{8,128}$/;

/**
 * Accept a caller-supplied correlation id only when it is safe to echo back in
 * logs and headers; otherwise mint one. Never trust an arbitrary header value.
 */
export function resolveRequestId(header: string | string[] | undefined): string {
  const candidate = Array.isArray(header) ? header[0] : header;
  if (typeof candidate === 'string' && REQUEST_ID_PATTERN.test(candidate)) return candidate;
  return `req_${randomUUID()}`;
}

import type { NextFunction, Request, Response } from 'express';
import { createTraceContext, resolveRequestId, runWithRequestContext } from './request-context';

export const REQUEST_ID_HEADER = 'x-request-id';

/**
 * Binds a correlation id to the request for the whole async lifetime so the
 * response envelope, error contract and (P2-006) structured logs agree.
 */
export function requestContextMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = resolveRequestId(req.headers[REQUEST_ID_HEADER]);
  res.setHeader(REQUEST_ID_HEADER, requestId);
  runWithRequestContext({ requestId, startedAt: Date.now(), trace: createTraceContext(req.headers.traceparent) }, next);
}

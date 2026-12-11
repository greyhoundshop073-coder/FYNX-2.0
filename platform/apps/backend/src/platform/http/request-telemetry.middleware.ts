import type { NextFunction, Request, Response } from 'express';
import { currentRequestId } from './request-context';

export interface RequestTelemetryRecord {
  readonly event: 'http.request.completed';
  readonly requestId: string;
  readonly method: string;
  readonly statusCode: number;
  readonly durationMs: number;
}

export type TelemetryWriter = (line: string) => void;
export type Clock = () => number;

function writeToStdout(line: string): void {
  process.stdout.write(line);
}

/**
 * Emit one structured event per completed HTTP request.
 *
 * Deliberately excludes URL/path, query strings, headers, cookies, IP addresses,
 * request/response bodies and user-agent data. This keeps correlation and
 * latency visibility without creating a second store of private user data.
 */
export function createRequestTelemetryMiddleware(
  write: TelemetryWriter = writeToStdout,
  now: Clock = Date.now,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = now();
    const requestId = currentRequestId();

    res.once('finish', () => {
      const record: RequestTelemetryRecord = {
        event: 'http.request.completed',
        requestId,
        method: req.method,
        statusCode: res.statusCode,
        durationMs: Math.max(0, now() - startedAt),
      };
      write(`${JSON.stringify(record)}\n`);
    });

    next();
  };
}

export const requestTelemetryMiddleware = createRequestTelemetryMiddleware();

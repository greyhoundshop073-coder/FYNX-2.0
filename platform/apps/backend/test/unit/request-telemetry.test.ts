import { EventEmitter } from 'node:events';
import type { ArgumentsHost } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ErrorEnvelopeFilter } from '../../src/platform/http/response.envelope';
import { createRequestTelemetryMiddleware } from '../../src/platform/http/request-telemetry.middleware';
import { runWithRequestContext } from '../../src/platform/http/request-context';

describe('request telemetry privacy', () => {
  it('records correlation, method, status and latency without request data', () => {
    const lines: string[] = [];
    let clock = 100;
    const middleware = createRequestTelemetryMiddleware((line) => lines.push(line), () => clock);
    const response = new EventEmitter() as Response;
    response.statusCode = 401;
    const request = {
      method: 'POST',
      url: '/api/v1/identity/login?email=private@example.test',
      headers: { authorization: 'Bearer secret-token' },
      body: { email: 'private@example.test', password: 'secret-password' },
    } as unknown as Request;
    let continued = false;

    runWithRequestContext(
      { requestId: 'trace-safe-123', startedAt: 100 },
      () => middleware(request, response, () => { continued = true; }),
    );
    expect(continued).toBe(true);

    clock = 145;
    response.emit('finish');

    expect(lines).toHaveLength(1);
    const record = JSON.parse(lines[0] ?? '') as Record<string, unknown>;
    expect(record).toEqual({
      event: 'http.request.completed',
      requestId: 'trace-safe-123',
      method: 'POST',
      statusCode: 401,
      durationMs: 45,
    });
    const serialized = JSON.stringify(record);
    expect(serialized).not.toContain('/identity/login');
    expect(serialized).not.toContain('private@example.test');
    expect(serialized).not.toContain('secret-token');
    expect(serialized).not.toContain('secret-password');
  });
});

describe('unexpected error log privacy', () => {
  it('logs safe diagnostic metadata without exception message or stack', () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
      }),
    } as unknown as ArgumentsHost;
    const filter = new ErrorEnvelopeFilter();
    const privateMessage = 'secret-password=never-log-this';

    try {
      runWithRequestContext(
        { requestId: 'trace-error-123', startedAt: 100 },
        () => filter.catch(new Error(privateMessage), host),
      );
      expect(log).toHaveBeenCalledTimes(1);
      const output = String(log.mock.calls[0]?.[0] ?? '');
      expect(JSON.parse(output)).toEqual({
        event: 'http.request.failed',
        requestId: 'trace-error-123',
        statusCode: 500,
        errorCode: 'INTERNAL',
        exceptionType: 'Error',
      });
      expect(output).not.toContain(privateMessage);
      expect(output).not.toContain('stack');
    } finally {
      log.mockRestore();
    }
  });
});

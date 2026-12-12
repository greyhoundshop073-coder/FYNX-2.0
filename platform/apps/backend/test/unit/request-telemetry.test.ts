import { EventEmitter } from 'node:events';
import type { NextFunction, Request, Response } from 'express';
import { requestTelemetryMiddleware } from '../../src/platform/http/request-telemetry.middleware';
import { runWithRequestContext } from '../../src/platform/http/request-context';

describe('privacy-safe request telemetry', () => {
  it('logs a structured route template and correlation id without request secrets', () => {
    const log = jest.fn();
    const logger = { log };
    const req = {
      method: 'GET',
      baseUrl: '/api/v1',
      route: { path: '/users/:userId' },
      originalUrl: '/api/v1/users/private-user?access_token=secret-token',
      headers: { authorization: 'Bearer secret-token' },
    } as unknown as Request;
    const res = Object.assign(new EventEmitter(), { statusCode: 200 }) as unknown as Response;
    const next = jest.fn() as NextFunction;

    runWithRequestContext(
      { requestId: 'req_12345678', startedAt: Date.now() },
      () => requestTelemetryMiddleware(logger)(req, res, next),
    );
    res.emit('finish');

    expect(next).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledTimes(1);
    const event = JSON.parse(log.mock.calls[0]?.[0] as string) as Record<string, unknown>;
    expect(event).toEqual({
      event: 'http.request.completed',
      requestId: 'req_12345678',
      method: 'GET',
      route: '/api/v1/users/:userId',
      statusCode: 200,
      durationMs: expect.any(Number),
    });
    expect(JSON.stringify(event)).not.toContain('secret-token');
    expect(JSON.stringify(event)).not.toContain('private-user');
  });

  it('uses a bounded unmatched label instead of logging an arbitrary URL', () => {
    const log = jest.fn();
    const req = {
      method: 'GET',
      baseUrl: '',
      originalUrl: '/reset-password?email=private@example.com',
    } as unknown as Request;
    const res = Object.assign(new EventEmitter(), { statusCode: 404 }) as unknown as Response;

    runWithRequestContext(
      { requestId: 'req_87654321', startedAt: Date.now() },
      () => requestTelemetryMiddleware({ log })(req, res, jest.fn()),
    );
    res.emit('finish');

    const event = JSON.parse(log.mock.calls[0]?.[0] as string) as Record<string, unknown>;
    expect(event.route).toBe('unmatched');
    expect(JSON.stringify(event)).not.toContain('private@example.com');
  });
});

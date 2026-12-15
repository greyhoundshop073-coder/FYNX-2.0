import { Logger, type ArgumentsHost } from '@nestjs/common';
import { ErrorEnvelopeFilter } from '../../src/platform/http/response.envelope';
import { runWithRequestContext } from '../../src/platform/http/request-context';

describe('privacy-safe HTTP error logging', () => {
  afterEach(() => jest.restoreAllMocks());

  it('does not write raw exception messages or stacks to application logs', () => {
    const errorLog = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const host = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as unknown as ArgumentsHost;

    runWithRequestContext(
      { requestId: 'req_12345678', startedAt: Date.now() },
      () => new ErrorEnvelopeFilter().catch(new Error('postgres://user:secret@db/private?token=abc'), host),
    );

    expect(errorLog).toHaveBeenCalledTimes(1);
    const logged = String(errorLog.mock.calls[0]?.[0]);
    expect(logged).toContain('http.request.failed');
    expect(logged).toContain('req_12345678');
    expect(logged).not.toContain('secret');
    expect(logged).not.toContain('token=abc');
    expect(response.status).toHaveBeenCalledWith(500);
  });
});

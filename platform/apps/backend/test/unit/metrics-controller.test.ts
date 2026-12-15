import { MetricsController } from '../../src/modules/health/metrics.controller';
import { DomainError } from '../../src/platform/errors/domain-error';
import { HttpMetricsService } from '../../src/platform/observability/http-metrics.service';

describe('internal metrics endpoint authorization', () => {
  it('keeps the scrape endpoint disabled when no token is configured', () => {
    const controller = new MetricsController({ env: { metricsToken: null } } as never, new HttpMetricsService());
    expect(() => controller.scrape(undefined, {} as never)).toThrow(DomainError);
  });

  it('requires a matching bearer token before returning Prometheus text', () => {
    const metrics = new HttpMetricsService();
    metrics.recordHttpRequest('GET', '/health', 200, 12);
    const controller = new MetricsController({ env: { metricsToken: 's'.repeat(32) } } as never, metrics);
    const response = { status: jest.fn().mockReturnThis(), set: jest.fn().mockReturnThis(), send: jest.fn() };
    expect(() => controller.scrape('Bearer wrong-token', response as never)).toThrow(DomainError);
    controller.scrape(`Bearer ${'s'.repeat(32)}`, response as never);
    expect(response.set).toHaveBeenCalledWith('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
    expect(response.send).toHaveBeenCalledWith(expect.stringContaining('fynx_http_requests_total'));
  });
});

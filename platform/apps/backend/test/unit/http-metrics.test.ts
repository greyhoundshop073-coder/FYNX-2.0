import { HttpMetricsService } from '../../src/platform/observability/http-metrics.service';

describe('HTTP metrics', () => {
  it('renders low-cardinality counters and duration histograms from route templates', () => {
    const metrics = new HttpMetricsService();
    metrics.recordHttpRequest('GET', '/api/v1/users/:userId', 200, 40);
    metrics.recordHttpRequest('GET', '/api/v1/users/:userId', 200, 120);
    metrics.recordHttpRequest('POST', '/api/v1/identity/login', 401, 8);

    const output = metrics.renderPrometheus();
    expect(output).toContain('fynx_http_requests_total{method="GET",route="/api/v1/users/:userId",status_code="200"} 2');
    expect(output).toContain('fynx_http_request_duration_seconds_bucket{method="GET",route="/api/v1/users/:userId",status_code="200",le="0.05"} 1');
    expect(output).toContain('fynx_http_request_duration_seconds_count{method="GET",route="/api/v1/users/:userId",status_code="200"} 2');
    expect(output).not.toContain('user-123');
  });

  it('escapes metric label values and bounds unexpected method/status values', () => {
    const metrics = new HttpMetricsService();
    metrics.recordHttpRequest('BAD METHOD', '/path/"quoted"\\route', 700, Number.NaN);
    const output = metrics.renderPrometheus();
    expect(output).toContain('method="OTHER"');
    expect(output).toContain('status_code="500"');
    expect(output).toContain('route="/path/\\"quoted\\"\\\\route"');
  });
});

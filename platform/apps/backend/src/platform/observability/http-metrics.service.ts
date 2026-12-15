import { Injectable } from '@nestjs/common';

const DURATION_BUCKETS_SECONDS = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10] as const;

interface HttpMetricSeries {
  method: string;
  route: string;
  statusCode: number;
  count: number;
  durationSumSeconds: number;
  durationBuckets: number[];
}

function escapeLabel(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

/**
 * Low-cardinality, process-local HTTP metrics in Prometheus exposition format.
 * Route templates are recorded by the request middleware; request data is never
 * used as a label. Counters reset on process restart and are not a durable store.
 */
@Injectable()
export class HttpMetricsService {
  private readonly series = new Map<string, HttpMetricSeries>();

  recordHttpRequest(method: string, route: string, statusCode: number, durationMs: number): void {
    const safeMethod = /^[A-Z]{3,10}$/.test(method) ? method : 'OTHER';
    const safeRoute = route.slice(0, 200);
    const safeStatus = Number.isInteger(statusCode) && statusCode >= 100 && statusCode <= 599 ? statusCode : 500;
    const key = JSON.stringify([safeMethod, safeRoute, safeStatus]);
    let metric = this.series.get(key);
    if (metric === undefined) {
      metric = {
        method: safeMethod,
        route: safeRoute,
        statusCode: safeStatus,
        count: 0,
        durationSumSeconds: 0,
        durationBuckets: DURATION_BUCKETS_SECONDS.map(() => 0),
      };
      this.series.set(key, metric);
    }

    const seconds = Number.isFinite(durationMs) ? Math.max(0, durationMs) / 1000 : 0;
    metric.count += 1;
    metric.durationSumSeconds += seconds;
    DURATION_BUCKETS_SECONDS.forEach((boundary, index) => {
      if (seconds <= boundary) metric!.durationBuckets[index] = (metric!.durationBuckets[index] ?? 0) + 1;
    });
  }

  renderPrometheus(): string {
    const rows = [
      '# HELP fynx_http_requests_total Completed HTTP requests.',
      '# TYPE fynx_http_requests_total counter',
      '# HELP fynx_http_request_duration_seconds HTTP request duration in seconds.',
      '# TYPE fynx_http_request_duration_seconds histogram',
    ];

    const metrics = [...this.series.values()].sort((a, b) =>
      [a.method, a.route, a.statusCode].join('|').localeCompare([b.method, b.route, b.statusCode].join('|')),
    );
    for (const metric of metrics) {
      const labels = `method="${escapeLabel(metric.method)}",route="${escapeLabel(metric.route)}",status_code="${metric.statusCode}"`;
      rows.push(`fynx_http_requests_total{${labels}} ${metric.count}`);
      DURATION_BUCKETS_SECONDS.forEach((boundary, index) => {
        rows.push(
          `fynx_http_request_duration_seconds_bucket{${labels},le="${boundary}"} ${metric.durationBuckets[index] ?? 0}`,
        );
      });
      rows.push(`fynx_http_request_duration_seconds_bucket{${labels},le="+Inf"} ${metric.count}`);
      rows.push(`fynx_http_request_duration_seconds_sum{${labels}} ${metric.durationSumSeconds.toFixed(6)}`);
      rows.push(`fynx_http_request_duration_seconds_count{${labels}} ${metric.count}`);
    }
    return `${rows.join('\n')}\n`;
  }
}

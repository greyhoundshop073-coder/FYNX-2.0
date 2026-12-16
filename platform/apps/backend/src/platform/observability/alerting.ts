import { Inject, Injectable, Logger } from '@nestjs/common';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface OperationalAlert {
  readonly code: string;
  readonly severity: AlertSeverity;
  /** Low-cardinality counters/booleans only; never user ids, payloads or raw errors. */
  readonly attributes: Readonly<Record<string, number | boolean | string>>;
}

export interface AlertSink {
  emit(alert: OperationalAlert): void | Promise<void>;
}

/**
 * Default sink: one structured log line per alert. External paging/chat
 * delivery (e.g. a webhook) must be provided as an approved AlertSink with
 * verified credentials; it stays disabled until then.
 */
@Injectable()
export class LoggingAlertSink implements AlertSink {
  private readonly logger = new Logger('FynxAlert');

  emit(alert: OperationalAlert): void {
    this.logger.warn(
      JSON.stringify({
        event: 'fynx.alert',
        code: alert.code,
        severity: alert.severity,
        ...alert.attributes,
      }),
    );
  }
}

/** Outbox batch counters used for alert evaluation (matches DispatchReport). */
export interface OutboxAlertMetrics {
  readonly claimed: number;
  readonly failed: number;
  readonly deadLettered: number;
  readonly leaseLost: number;
  readonly leaseRenewalFailures: number;
}

/**
 * P2-003/P2-006 alerting boundary. It converts operational counters into a
 * small, fixed set of alert codes that dashboards and an AlertSink can consume.
 * Thresholds are deterministic and documented so they can be tested.
 */
@Injectable()
export class AlertNotifier {
  constructor(@Inject(LoggingAlertSink) private readonly sink: AlertSink = new LoggingAlertSink()) {}

  async outboxBatch(report: OutboxAlertMetrics): Promise<OperationalAlert[]> {
    const alerts: OperationalAlert[] = [];
    if (report.deadLettered > 0) {
      alerts.push({
        code: 'outbox.dead_lettered',
        severity: 'critical',
        attributes: { count: report.deadLettered },
      });
    }
    if (report.failed > 0) {
      alerts.push({
        code: 'outbox.delivery_failures',
        severity: 'warning',
        attributes: { count: report.failed, deadLettered: report.deadLettered },
      });
    }
    if (report.leaseLost > 0 || report.leaseRenewalFailures > 0) {
      alerts.push({
        code: 'outbox.lease_instability',
        severity: 'warning',
        attributes: {
          leaseLost: report.leaseLost,
          leaseRenewalFailures: report.leaseRenewalFailures,
        },
      });
    }
    for (const alert of alerts) {
      await this.sink.emit(alert);
    }
    return alerts;
  }

  /** HTTP 5xx counter emitted on metrics/health review. */
  async serverErrorRate(count: number, windowSeconds: number): Promise<OperationalAlert[]> {
    if (count < 10) return [];
    const alert: OperationalAlert = {
      code: 'http.server_error_rate',
      severity: 'critical',
      attributes: { count, windowSeconds },
    };
    await this.sink.emit(alert);
    return [alert];
  }
}

import { AlertNotifier, type AlertSink, type OperationalAlert } from '../../src/platform/observability/alerting';

function capture(): { sink: AlertSink; alerts: OperationalAlert[] } {
  const alerts: OperationalAlert[] = [];
  return { sink: { emit: (alert) => void alerts.push(alert) }, alerts };
}

describe('AlertNotifier (P2-003/P2-006 operational alerting interface)', () => {
  it('emits nothing for a healthy outbox batch', async () => {
    const { sink, alerts } = capture();
    const notifier = new AlertNotifier(sink);
    await expect(
      notifier.outboxBatch({ claimed: 5, failed: 0, deadLettered: 0, leaseLost: 0, leaseRenewalFailures: 0 }),
    ).resolves.toEqual([]);
    expect(alerts).toEqual([]);
  });

  it('raises critical dead-letter and warning failure/lease alerts with counter-only attributes', async () => {
    const { sink, alerts } = capture();
    const notifier = new AlertNotifier(sink);
    const emitted = await notifier.outboxBatch({
      claimed: 10,
      failed: 3,
      deadLettered: 1,
      leaseLost: 2,
      leaseRenewalFailures: 0,
    });
    expect(emitted.map((a) => [a.code, a.severity])).toEqual([
      ['outbox.dead_lettered', 'critical'],
      ['outbox.delivery_failures', 'warning'],
      ['outbox.lease_instability', 'warning'],
    ]);
    expect(alerts[0]!.attributes).toEqual({ count: 1 });
    expect(JSON.stringify(alerts)).not.toMatch(/user|payload|token|email/i);
  });

  it('flags server-error rate only above the documented threshold', async () => {
    const { sink, alerts } = capture();
    const notifier = new AlertNotifier(sink);
    await expect(notifier.serverErrorRate(9, 300)).resolves.toEqual([]);
    const emitted = await notifier.serverErrorRate(10, 300);
    expect(emitted[0]).toMatchObject({ code: 'http.server_error_rate', severity: 'critical' });
    expect(alerts).toHaveLength(1);
  });
});

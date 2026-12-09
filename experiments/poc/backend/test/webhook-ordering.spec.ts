import { resolveWebhookDelivery } from '../src/invariants';

/**
 * FYNX-P0-005 regression: webhook delivery ordering.
 *
 * Defect: only the event ID was deduplicated. A redelivered older event (for
 * example `payment.failed` losing a race with `payment.succeeded`) was
 * accepted as the newest state of its payment reference because no
 * per-reference progress was tracked.
 */
describe('webhook delivery ordering', () => {
  it('applies the first event for a reference', () => {
    const decision = resolveWebhookDelivery({ eventId: 'evt-1', eventSequence: 1 });
    expect(decision).toEqual({ applied: true, stale: false, nextSequence: 1, nextEventId: 'evt-1' });
  });

  it('applies a strictly newer sequence', () => {
    const decision = resolveWebhookDelivery({
      eventId: 'evt-2',
      eventSequence: 2,
      lastAppliedSequence: 1,
      lastAppliedEventId: 'evt-1',
    });
    expect(decision).toEqual({ applied: true, stale: false, nextSequence: 2, nextEventId: 'evt-2' });
  });

  it('rejects an out-of-order older event and keeps the newer state', () => {
    const decision = resolveWebhookDelivery({
      eventId: 'evt-old',
      eventSequence: 1,
      lastAppliedSequence: 3,
      lastAppliedEventId: 'evt-new',
    });
    expect(decision).toEqual({
      applied: false,
      stale: true,
      nextSequence: 3,
      nextEventId: 'evt-new',
    });
  });

  it('treats a repeated sequence from a different event as stale, not newer', () => {
    const decision = resolveWebhookDelivery({
      eventId: 'evt-other',
      eventSequence: 2,
      lastAppliedSequence: 2,
      lastAppliedEventId: 'evt-2',
    });
    expect(decision.applied).toBe(false);
    expect(decision.stale).toBe(true);
    expect(decision.nextEventId).toBe('evt-2');
  });

  it('keeps arrival order authoritative when the provider supplies no sequence', () => {
    const decision = resolveWebhookDelivery({
      eventId: 'evt-no-seq',
      lastAppliedSequence: 7,
      lastAppliedEventId: 'evt-7',
    });
    expect(decision).toEqual({
      applied: true,
      stale: false,
      nextSequence: 7,
      nextEventId: 'evt-no-seq',
    });
  });

  it('refuses a sequence that is not a non-negative safe integer', () => {
    expect(() => resolveWebhookDelivery({ eventId: 'evt', eventSequence: -1 })).toThrow(
      /non-negative safe integer/,
    );
    expect(() => resolveWebhookDelivery({ eventId: 'evt', eventSequence: 1.5 })).toThrow(
      /non-negative safe integer/,
    );
    expect(() =>
      resolveWebhookDelivery({ eventId: 'evt', eventSequence: Number.MAX_SAFE_INTEGER + 2 }),
    ).toThrow(/non-negative safe integer/);
  });
});

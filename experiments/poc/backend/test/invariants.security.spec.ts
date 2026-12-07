import { createHmac } from 'node:crypto';
import {
  canExecuteConsequentialAiAction,
  isBalanced,
  reserveInventory,
  SyntheticWebhookRegistry,
  uniqueDelivery,
  verifyWebhookSignature,
} from '../src/invariants';

describe('security and data-integrity invariants', () => {
  it('verifies HMAC-SHA256 over the exact webhook body and rejects tampering', () => {
    const secret = 'fynx-unit-test-webhook-secret-32-bytes-minimum';
    const body = Buffer.from('{"id":"evt-1","amountMinor":1250}');
    const signature = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex');
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(Buffer.from('{"id":"evt-1","amountMinor":1251}'), signature, secret)).toBe(false);
    expect(verifyWebhookSignature(body, undefined, secret)).toBe(false);
    expect(verifyWebhookSignature(body, signature, undefined)).toBe(false);
    expect(verifyWebhookSignature(body, 'sha256=not-a-valid-signature', secret)).toBe(false);
  });

  it('deduplicates verified webhook events and rejects event-ID reuse with different content', () => {
    const registry = new SyntheticWebhookRegistry();
    const secret = 'fynx-unit-test-webhook-secret-32-bytes-minimum';
    const body = Buffer.from('{"id":"evt-1","type":"payment.succeeded"}');
    const signature = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex');
    expect(registry.accept('evt-1', body, signature, secret)).toBe('accepted');
    expect(registry.accept('evt-1', body, signature, secret)).toBe('duplicate');

    const changed = Buffer.from('{"id":"evt-1","type":"payment.refunded"}');
    const changedSignature = 'sha256=' + createHmac('sha256', secret).update(changed).digest('hex');
    expect(() => registry.accept('evt-1', changed, changedSignature, secret)).toThrow(/different payload/);
    expect(() => registry.accept('evt-2', body, 'sha256=' + '0'.repeat(64), secret)).toThrow('Invalid webhook signature');
  });

  it('prevents overselling the final inventory unit', () => {
    expect(reserveInventory(1, 1)).toBe(0);
    expect(() => reserveInventory(0, 1)).toThrow('Insufficient inventory');
    expect(() => reserveInventory(1, 2)).toThrow('Insufficient inventory');
  });

  it('requires authenticated scope and explicit AI confirmation', () => {
    expect(canExecuteConsequentialAiAction({ authenticated: true, authorizedForScope: true, explicitlyConfirmed: true })).toBe(true);
    expect(canExecuteConsequentialAiAction({ authenticated: true, authorizedForScope: true, explicitlyConfirmed: false })).toBe(false);
    expect(canExecuteConsequentialAiAction({ authenticated: false, authorizedForScope: true, explicitlyConfirmed: true })).toBe(false);
    expect(canExecuteConsequentialAiAction({ authenticated: true, authorizedForScope: false, explicitlyConfirmed: true })).toBe(false);
  });

  it('requires balanced, non-negative safe-integer minor-unit ledger entries', () => {
    expect(isBalanced([
      { debit: 100, credit: 0, status: 'posted' },
      { debit: 0, credit: 100, status: 'posted' },
    ])).toBe(true);
    expect(isBalanced([
      { debit: 100, credit: 0, status: 'posted' },
      { debit: 0, credit: 99, status: 'posted' },
    ])).toBe(false);
    expect(isBalanced([{ debit: -1, credit: 0, status: 'posted' }])).toBe(false);
    expect(isBalanced([
      { debit: 10, credit: 10, status: 'posted' },
      { debit: 0, credit: 0, status: 'posted' },
    ])).toBe(false);
    expect(isBalanced([
      { debit: 1.5, credit: 0, status: 'posted' },
      { debit: 0, credit: 1.5, status: 'posted' },
    ])).toBe(false);
    expect(isBalanced([
      { debit: Number.MAX_SAFE_INTEGER + 1, credit: 0, status: 'posted' },
      { debit: 0, credit: Number.MAX_SAFE_INTEGER + 1, status: 'posted' },
    ])).toBe(false);
  });

  it('uses exact BigInt totals when multiple safe-integer entries exceed the JS safe sum', () => {
    const amount = Number.MAX_SAFE_INTEGER;
    expect(isBalanced([
      { debit: amount, credit: 0, status: 'posted' },
      { debit: amount, credit: 0, status: 'posted' },
      { debit: 0, credit: amount, status: 'posted' },
      { debit: 0, credit: amount, status: 'posted' },
    ])).toBe(true);
  });

  it('deduplicates message delivery using an idempotency key', () => {
    const seen = new Set<string>();
    expect(uniqueDelivery(seen, 'message-1', { body: 'synthetic' })).toEqual({ body: 'synthetic' });
    expect(uniqueDelivery(seen, 'message-1', { body: 'synthetic' })).toBeNull();
  });
});

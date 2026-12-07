import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeResource, IdempotencyRegistry, Inventory, validateBalancedLedger, authorizeAiExecution } from '../src/contracts.mjs';

test('resource access is owner-scoped and requires active session', () => {
  assert.equal(authorizeResource({ id: 'u1', sessionActive: true }, { ownerId: 'u1' }), true);
  assert.equal(authorizeResource({ id: 'u2', sessionActive: true }, { ownerId: 'u1' }), false);
  assert.equal(authorizeResource({ id: 'u1', sessionActive: false }, { ownerId: 'u1' }), false);
});

test('duplicate webhook/job key applies business effect once', () => {
  const registry = new IdempotencyRegistry();
  let effects = 0;
  assert.equal(registry.apply('evt-1', () => ++effects).applied, true);
  assert.equal(registry.apply('evt-1', () => ++effects).applied, false);
  assert.equal(effects, 1);
});

test('concurrent final-unit reservation cannot oversell in single-process atomic contract', async () => {
  const stock = new Inventory(1);
  const results = await Promise.all(Array.from({ length: 100 }, async () => stock.reserve(1)));
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(stock.available, 0);
});

test('ledger requires positive balanced debit and credit entries', () => {
  assert.equal(validateBalancedLedger([{ side: 'debit', amountMinor: 1250 }, { side: 'credit', amountMinor: 1250 }]), true);
  assert.equal(validateBalancedLedger([{ side: 'debit', amountMinor: 1250 }, { side: 'credit', amountMinor: 1249 }]), false);
  assert.equal(validateBalancedLedger([{ side: 'debit', amountMinor: -1 }, { side: 'credit', amountMinor: -1 }]), false);
});

test('AI consequential execution requires matching user and fresh explicit confirmation', () => {
  const base = { authenticated: true, userId: 'u1', requestedUserId: 'u1', confirmed: true, confirmationFresh: true };
  assert.equal(authorizeAiExecution(base), true);
  assert.equal(authorizeAiExecution({ ...base, confirmed: false }), false);
  assert.equal(authorizeAiExecution({ ...base, requestedUserId: 'u2' }), false);
  assert.equal(authorizeAiExecution({ ...base, confirmationFresh: false }), false);
});

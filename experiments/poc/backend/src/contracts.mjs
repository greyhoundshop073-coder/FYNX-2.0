/** Disposable DEC-025 domain contract spike. No network or external provider calls. */
export function authorizeResource(actor, resource) {
  return Boolean(actor?.id && resource?.ownerId === actor.id && actor.sessionActive === true);
}

export class IdempotencyRegistry {
  #effects = new Map();
  apply(key, effect) {
    if (!key) throw new Error('idempotency key required');
    if (this.#effects.has(key)) return { applied: false, result: this.#effects.get(key) };
    const result = effect();
    this.#effects.set(key, result);
    return { applied: true, result };
  }
}

export class Inventory {
  #available;
  constructor(initial) {
    if (!Number.isSafeInteger(initial) || initial < 0) throw new Error('invalid inventory');
    this.#available = initial;
  }
  reserve(quantity = 1) {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('invalid quantity');
    if (this.#available < quantity) return false;
    this.#available -= quantity;
    return true;
  }
  get available() { return this.#available; }
}

export function validateBalancedLedger(entries) {
  if (!Array.isArray(entries) || entries.length < 2) return false;
  if (entries.some(e => !Number.isSafeInteger(e.amountMinor) || e.amountMinor <= 0 || !['debit', 'credit'].includes(e.side))) return false;
  const debit = entries.filter(e => e.side === 'debit').reduce((n, e) => n + e.amountMinor, 0);
  const credit = entries.filter(e => e.side === 'credit').reduce((n, e) => n + e.amountMinor, 0);
  return debit === credit && debit > 0;
}

export function authorizeAiExecution({ authenticated, userId, requestedUserId, confirmed, confirmationFresh }) {
  return authenticated === true && Boolean(userId) && userId === requestedUserId && confirmed === true && confirmationFresh === true;
}

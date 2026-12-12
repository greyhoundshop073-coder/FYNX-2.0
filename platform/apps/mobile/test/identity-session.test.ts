import { beforeEach, describe, expect, it, vi } from 'vitest';

const clearToken = vi.hoisted(() => vi.fn());
vi.mock('../src/security/identity-token-store', () => ({
  identityTokenStore: { clear: clearToken },
}));

import { identitySessionEvents } from '../src/security/identity-session-events';
import { invalidateIdentitySession } from '../src/security/identity-session';

describe('authenticated session invalidation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearToken.mockResolvedValue(undefined);
  });

  it('clears the secure token and broadcasts unauthorized state to mounted consumers', async () => {
    const listener = vi.fn();
    const unsubscribe = identitySessionEvents.subscribe(listener);
    await expect(invalidateIdentitySession()).resolves.toBe(true);
    expect(clearToken).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledWith({ reason: 'unauthorized', tokenCleared: true });
    unsubscribe();
  });

  it('broadcasts a failed secure-store clear instead of claiming the token was removed', async () => {
    const listener = vi.fn();
    clearToken.mockRejectedValue(new Error('keystore unavailable'));
    const unsubscribe = identitySessionEvents.subscribe(listener);
    await expect(invalidateIdentitySession()).resolves.toBe(false);
    expect(listener).toHaveBeenCalledWith({ reason: 'unauthorized', tokenCleared: false });
    unsubscribe();
  });
});

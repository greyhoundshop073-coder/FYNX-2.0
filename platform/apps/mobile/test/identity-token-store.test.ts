import { beforeEach, describe, expect, it, vi } from 'vitest';

const secureStore = vi.hoisted(() => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

vi.mock('expo-secure-store', () => secureStore);

import { identityTokenStore } from '../src/security/identity-token-store.native';

describe('OS-protected identity token storage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reads from Expo SecureStore', async () => {
    secureStore.getItemAsync.mockResolvedValue('a'.repeat(43));
    await expect(identityTokenStore.read()).resolves.toBe('a'.repeat(43));
    expect(secureStore.getItemAsync).toHaveBeenCalledWith('com.fynx.identity.access-token.v1');
  });

  it('writes only a valid opaque bearer token to SecureStore', async () => {
    secureStore.setItemAsync.mockResolvedValue(undefined);
    await identityTokenStore.write('b'.repeat(43));
    expect(secureStore.setItemAsync).toHaveBeenCalledWith('com.fynx.identity.access-token.v1', 'b'.repeat(43));
  });

  it('refuses malformed tokens and never falls back to browser or AsyncStorage', async () => {
    await expect(identityTokenStore.write('not-a-token')).rejects.toThrow('malformed identity token');
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('deletes the local token through SecureStore', async () => {
    secureStore.deleteItemAsync.mockResolvedValue(undefined);
    await identityTokenStore.clear();
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith('com.fynx.identity.access-token.v1');
  });
});

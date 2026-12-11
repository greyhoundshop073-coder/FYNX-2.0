import * as SecureStore from 'expo-secure-store';

const IDENTITY_TOKEN_KEY = 'com.fynx.identity.access-token.v1';

/**
 * Access tokens belong in the OS-protected keychain/keystore, never in
 * AsyncStorage, browser localStorage, logs or analytics.
 */
export const identityTokenStore = {
  read(): Promise<string | null> {
    return SecureStore.getItemAsync(IDENTITY_TOKEN_KEY);
  },

  write(token: string): Promise<void> {
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) {
      return Promise.reject(new Error('Refusing to store a malformed identity token.'));
    }
    return SecureStore.setItemAsync(IDENTITY_TOKEN_KEY, token);
  },

  clear(): Promise<void> {
    return SecureStore.deleteItemAsync(IDENTITY_TOKEN_KEY);
  },
};

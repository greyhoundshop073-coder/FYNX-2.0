/**
 * Browser/preview fallback. Native Metro builds prefer the matching
 * identity-token-store.native.ts implementation. Never persist bearer tokens
 * in browser storage or silently downgrade native sign-in to plaintext.
 */
export const identityTokenStore = {
  read(): Promise<string | null> {
    return Promise.resolve(null);
  },

  write(_token: string): Promise<void> {
    return Promise.reject(new Error('Secure device storage is available only in the installed FYNX app.'));
  },

  clear(): Promise<void> {
    return Promise.resolve();
  },
};

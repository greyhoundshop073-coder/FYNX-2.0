import { identityTokenStore } from './identity-token-store';
import { identitySessionEvents } from './identity-session-events';

/**
 * Clears a locally stored bearer after the server rejects it and informs any
 * mounted identity-session view. A storage failure is surfaced to listeners;
 * callers must not silently claim that the local token was removed.
 */
export async function invalidateIdentitySession(): Promise<boolean> {
  let tokenCleared = true;
  try {
    await identityTokenStore.clear();
  } catch {
    tokenCleared = false;
  }
  identitySessionEvents.notifyUnauthorized(tokenCleared);
  return tokenCleared;
}

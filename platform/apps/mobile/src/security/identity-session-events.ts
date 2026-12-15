export interface IdentitySessionInvalidationEvent {
  readonly reason: 'unauthorized';
  readonly tokenCleared: boolean;
}

export type IdentitySessionInvalidationListener = (event: IdentitySessionInvalidationEvent) => void;

const listeners = new Set<IdentitySessionInvalidationListener>();

export const identitySessionEvents = {
  subscribe(listener: IdentitySessionInvalidationListener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  notifyUnauthorized(tokenCleared: boolean): void {
    const event: IdentitySessionInvalidationEvent = { reason: 'unauthorized', tokenCleared };
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch {
        // A view listener must never prevent an API response from being handled.
      }
    }
  },
};

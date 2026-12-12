type Listener = () => void;

const listeners = new Set<Listener>();

/** Notify mounted consumers that the server-owned unread count may have changed. */
export function emitNotificationsChanged(): void {
  for (const listener of [...listeners]) listener();
}

export function subscribeNotificationsChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

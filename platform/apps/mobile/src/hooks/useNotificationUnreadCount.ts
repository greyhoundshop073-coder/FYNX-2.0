import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { listNotifications } from '../api/notifications';
import { identityTokenStore } from '../security/identity-token-store';
import { subscribeNotificationsChanged } from '../state/notification-events';

export function useNotificationUnreadCount(baseUrl?: string): { readonly count: number | null; readonly refresh: () => Promise<void> } {
  const [count, setCount] = useState<number | null>(null);
  const mounted = useRef(true);
  const refresh = useCallback(async () => {
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        if (mounted.current) setCount(null);
        return;
      }
      const page = await listNotifications(token, { limit: 1 }, { ...(baseUrl === undefined ? {} : { baseUrl }) });
      if (mounted.current) setCount(page.unreadCount);
    } catch {
      // Do not display a potentially stale unread badge after a failed refresh.
      if (mounted.current) setCount(null);
    }
  }, [baseUrl]);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    const unsubscribe = subscribeNotificationsChanged(() => { void refresh(); });
    return () => {
      mounted.current = false;
      appStateSubscription.remove();
      unsubscribe();
    };
  }, [refresh]);

  return { count, refresh };
}

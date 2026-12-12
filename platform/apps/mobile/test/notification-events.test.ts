import { afterEach, describe, expect, it, vi } from 'vitest';
import { emitNotificationsChanged, subscribeNotificationsChanged } from '../src/state/notification-events';

describe('notification state change signal', () => {
  afterEach(() => vi.restoreAllMocks());

  it('notifies mounted unread-count consumers and supports unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeNotificationsChanged(listener);
    emitNotificationsChanged();
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    emitNotificationsChanged();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NotificationPreferencesScreen } from './NotificationPreferencesScreen';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { listNotifications, markAllNotificationsRead, markNotificationsRead, NotificationApiError, type NotificationRecord } from '../api/notifications';
import { ScreenState } from '../components/ScreenState';
import { emitNotificationsChanged } from '../state/notification-events';
import { identityTokenStore } from '../security/identity-token-store';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface NotificationsScreenProps {
  readonly onBack: () => void;
  readonly onOpenAccount: () => void;
  readonly onOpenTarget?: (target: { readonly type: string; readonly id: string }) => void;
  readonly apiBaseUrl?: string;
}

type ScreenPhase = 'loading' | 'signed-out' | 'error' | 'ready';

function notificationTitle(type: string): string {
  switch (type) {
    case 'security.sign_in': return 'New sign-in to your FYNX account';
    case 'message.received': return 'You received a message';
    case 'message.mention': return 'You were mentioned in a conversation';
    case 'social.reply': return 'Someone replied to your post';
    case 'social.reaction': return 'Someone reacted to your post';
    case 'social.mention': return 'Someone mentioned you in a post';
    case 'social.story.reply': return 'Someone replied to your Story';
    case 'social.story.reaction': return 'Someone reacted to your Story';
    case 'social.group.invitation': return 'You were invited to a community';
    case 'social.group.join_request': return 'A member requested to join your community';
    case 'social.group.join_request_result': return 'Your community join request was reviewed';
    case 'marketplace.order.updated': return 'An order was updated';
    case 'marketplace.listing.updated': return 'A marketplace listing was updated';
    case 'account.updated': return 'Your account was updated';
    case 'ai.task.completed': return 'Your FYNX AI task is complete';
    default: return 'FYNX account activity';
  }
}

function groupNotifications(items: readonly NotificationRecord[]): { title: string; items: NotificationRecord[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const week = today - 6 * 24 * 60 * 60 * 1000;
  const groups = new Map<string, NotificationRecord[]>([['Today', []], ['This week', []], ['Earlier', []]]);
  for (const item of items) {
    const date = new Date(item.createdAt).getTime();
    const key = date >= today ? 'Today' : date >= week ? 'This week' : 'Earlier';
    groups.get(key)?.push(item);
  }
  return [...groups.entries()].filter((entry) => entry[1].length > 0).map(([title, grouped]) => ({ title, items: grouped }));
}

function formatTime(value: string): string {
  return new Date(value).toLocaleString();
}

export function NotificationsScreen({ onBack, onOpenAccount, onOpenTarget = () => undefined, apiBaseUrl }: NotificationsScreenProps) {
  const { colors } = useTheme();
  const [phase, setPhase] = useState<ScreenPhase>('loading');
  const [items, setItems] = useState<readonly NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [preferencesVisible, setPreferencesVisible] = useState(false);

  const load = useCallback(async (cursor?: string, append = false) => {
    if (!append) setLoading(true);
    setError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setPhase('signed-out');
        setItems([]);
        setUnreadCount(0);
        setNextCursor(null);
        return;
      }
      const page = await listNotifications(
        token,
        { limit: 30, ...(cursor === undefined ? {} : { cursor }) },
        { ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }) },
      );
      setItems((current) => {
        if (!append) return page.items;
        const seen = new Set(current.map((item) => item.id));
        return [...current, ...page.items.filter((item) => !seen.has(item.id))];
      });
      setUnreadCount(page.unreadCount);
      setNextCursor(page.nextCursor);
      setPhase('ready');
      setError(null);
    } catch (cause) {
      if (cause instanceof NotificationApiError && cause.status === 401) {
        setPhase('signed-out');
        setItems([]);
        setUnreadCount(0);
        setNextCursor(null);
        setError(cause.message);
      } else {
        setPhase((current) => current === 'ready' ? 'ready' : 'error');
        setError(cause instanceof Error ? cause.message : 'FYNX could not load notifications. Try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  useEffect(() => {
    void load();
  }, [load]);

  const sections = useMemo(() => groupNotifications(items), [items]);

  const markRead = useCallback(async (id: string): Promise<boolean> => {
    setBusy(true);
    setNotice(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setPhase('signed-out');
        return false;
      }
      await markNotificationsRead(token, [id], { ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }) });
      emitNotificationsChanged();
      await load();
      return true;
    } catch (cause) {
      if (cause instanceof NotificationApiError && cause.status === 401) {
        setPhase('signed-out');
        setItems([]);
        setUnreadCount(0);
        setNextCursor(null);
      }
      setNotice(cause instanceof Error ? cause.message : 'FYNX could not update this notification.');
      return false;
    } finally {
      setBusy(false);
    }
  }, [apiBaseUrl, load]);

  const markAllRead = useCallback(async () => {
    if (unreadCount === 0) return;
    setBusy(true);
    setNotice(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setPhase('signed-out');
        return;
      }
      await markAllNotificationsRead(token, { ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }) });
      emitNotificationsChanged();
      await load();
    } catch (cause) {
      if (cause instanceof NotificationApiError && cause.status === 401) {
        setPhase('signed-out');
        setItems([]);
        setUnreadCount(0);
        setNextCursor(null);
      }
      setNotice(cause instanceof Error ? cause.message : 'FYNX could not mark notifications as read.');
    } finally {
      setBusy(false);
    }
  }, [apiBaseUrl, load, unreadCount]);

  const openItem = useCallback(async (item: NotificationRecord) => {
    const marked = await markRead(item.id);
    if (!marked) return;
    if (item.target.type === 'account') {
      onOpenAccount();
    } else if (item.target.type === 'post' || item.target.type === 'story' || item.target.type === 'group') {
      onOpenTarget(item.target);
    } else {
      setNotice('This notification destination is not available in this build yet.');
    }
  }, [markRead, onOpenAccount, onOpenTarget]);

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }} tintColor={colors.accent} />
  );

  if (preferencesVisible) {
    return <NotificationPreferencesScreen onBack={() => setPreferencesVisible(false)} apiBaseUrl={apiBaseUrl} />;
  }

  return (
    <Screen title="Notifications" subtitle={unreadCount > 0 ? String(unreadCount) + ' unread' : 'Your account activity'} onBack={onBack} backLabel="previous screen" refreshControl={refreshControl}>
      <Pressable accessibilityRole="button" onPress={() => setPreferencesVisible(true)} style={[styles.preferencesLink, { borderColor: colors.hairline }]}>
        <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.markAllText, { color: colors.textPrimary }]}>Notification preferences</Text>
      </Pressable>
      {notice ? <Text accessibilityRole="alert" style={[styles.notice, { color: colors.warning }]}>{notice}</Text> : null}
      {error && items.length > 0 ? <Text accessibilityRole="alert" style={[styles.notice, { color: colors.warning }]}>{error}</Text> : null}
      {phase === 'signed-out' ? (
        <ScreenState kind="gated" title="Sign in to view notifications" description="Your notifications are private to your FYNX account." />
      ) : phase === 'loading' && items.length === 0 ? (
        <ScreenState kind="loading" title="Loading notifications" description="Checking your latest account activity." />
      ) : phase === 'error' && items.length === 0 ? (
        <ScreenState kind="error" title="Notifications could not load" description={error ?? 'Try again when your connection is available.'} onRetry={() => { void refresh(); }} />
      ) : items.length === 0 ? (
        <ScreenState kind="empty" title="You are all caught up" description="New account and product activity will appear here when it happens." />
      ) : (
        <>
          <View style={styles.actions}>
            <Text style={[styles.count, { color: colors.textSecondary }]}>{unreadCount} unread</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: unreadCount === 0 || busy }}
              disabled={unreadCount === 0 || busy}
              onPress={() => { void markAllRead(); }}
              style={({ pressed }) => [styles.markAll, { borderColor: colors.hairline, opacity: pressed || busy || unreadCount === 0 ? 0.5 : 1 }]}
            >
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.markAllText, { color: colors.textPrimary }]}>Mark all read</Text>
            </Pressable>
          </View>
          {sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.sectionTitle, { color: colors.textSecondary }]}>{section.title}</Text>
              {section.items.map((item) => {
                const unread = item.readAt === null;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={notificationTitle(item.type) + (unread ? ', unread' : ', read')}
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    onPress={() => { void openItem(item); }}
                    style={({ pressed }) => [
                      styles.notification,
                      { backgroundColor: unread ? colors.surface : colors.surfaceMuted, borderColor: colors.hairline, opacity: pressed ? 0.75 : 1 },
                    ]}
                  >
                    <View style={[styles.indicator, { backgroundColor: unread ? colors.accent : colors.hairline }]} />
                    <View style={styles.notificationBody}>
                      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.notificationTitle, { color: colors.textPrimary }]}>{notificationTitle(item.type)}</Text>
                      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.notificationMeta, { color: colors.textSecondary }]}>{item.target.type === 'account' ? 'Account security' : 'FYNX activity'} · {formatTime(item.createdAt)}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          {nextCursor !== null ? (
            <Pressable accessibilityRole="button" disabled={loading} onPress={() => { void load(nextCursor, true); }} style={[styles.loadMore, { borderColor: colors.hairline, opacity: loading ? 0.5 : 1 }]}>
              <Text style={[styles.markAllText, { color: colors.textPrimary }]}>{loading ? 'Loading…' : 'Load older notifications'}</Text>
            </Pressable>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  preferencesLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.md, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  count: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  markAll: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.md, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md },
  markAllText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  section: { gap: space.sm },
  sectionTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  notification: { minHeight: 72, flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.md },
  indicator: { width: 8, height: 8, borderRadius: radius.pill },
  notificationBody: { flex: 1, gap: space.xxs },
  notificationTitle: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight, fontWeight: '600' },
  notificationMeta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  loadMore: { minHeight: 48, justifyContent: 'center', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md },
});

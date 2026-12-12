import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';
import { useNotificationUnreadCount } from '../hooks/useNotificationUnreadCount';
import { useTheme } from '../theme/ThemeProvider';

export interface HomeScreenProps {
  /** Contextual Marketplace entry point; resolves to `/discover/marketplace`. */
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
}

export function HomeScreen({ onOpenMarketplace, onOpenNotifications }: HomeScreenProps) {
  const { colors } = useTheme();
  const unread = useNotificationUnreadCount();
  const count = unread.count;
  const headerAction = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count !== null && count > 0 ? 'Notifications, ' + count + ' unread' : 'Notifications'}
      onPress={onOpenNotifications}
      style={({ pressed }) => [styles.notificationButton, { borderColor: colors.hairline, opacity: pressed ? 0.7 : 1 }]}
    >
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.bell, { color: colors.textPrimary }]}>🔔</Text>
      {count !== null && count > 0 ? (
        <View style={[styles.badge, { backgroundColor: colors.danger }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={styles.badgeText}>{count > 99 ? '99+' : String(count)}</Text>
        </View>
      ) : null}
    </Pressable>
  );

  return (
    <Screen title="Home" subtitle="Connect. Discover. Trade." headerAction={headerAction}>
      <ScreenState
        kind="empty"
        title="Your feed starts here"
        description="Posts from the people and shops you follow will appear here. Nothing is shown until real accounts and posts exist."
      />
      <Card
        title="Marketplace"
        description="Marketplace is a destination inside Discover. This is a contextual entry point from Home."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notificationButton: {
    minWidth: 48,
    minHeight: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bell: { fontSize: 21, lineHeight: 28 },
  badge: {
    position: 'absolute',
    top: -3,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, lineHeight: 14, fontWeight: '600' },
});

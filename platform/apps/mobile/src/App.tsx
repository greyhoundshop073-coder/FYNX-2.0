import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { TabKey } from '@fynx/design-tokens';
import { CreateSheet } from './components/CreateSheet';
import { TabBar } from './components/TabBar';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MarketplaceScreen } from './screens/MarketplaceScreen';
import { MeScreen } from './screens/MeScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { NotificationPreferencesScreen } from './screens/NotificationPreferencesScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { SellerCentreScreen } from './screens/SellerCentreScreen';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';
import {
  goBack,
  initialNavState,
  navigate,
  navigateToDeepLink,
  underlyingRoute,
  type NavState,
} from './navigation/navigator';
import type { BaseRouteId, RouteId } from './navigation/paths';

export type PendingNotificationTarget =
  | { readonly type: 'post'; readonly id: string }
  | { readonly type: 'story'; readonly id: string }
  | { readonly type: 'group'; readonly id: string };

interface RouteContentProps {
  readonly route: BaseRouteId;
  readonly onNavigate: (route: RouteId) => void;
  readonly onBack: () => void;
  readonly notificationTarget: PendingNotificationTarget | null;
  readonly onNotificationTargetConsumed: () => void;
  readonly onOpenNotificationTarget: (target: { readonly type: string; readonly id: string }) => void;
}

/** One destination per implemented route id; every visible action resolves to a real route. */
function RouteContent({ route, onNavigate, onBack, notificationTarget, onNotificationTargetConsumed, onOpenNotificationTarget }: RouteContentProps) {
  switch (route) {
    case 'home':
      return (
        <HomeScreen
          onOpenNotifications={() => onNavigate('notifications')}
          onOpenCreate={() => onNavigate('create')}
          onOpenDiscover={() => onNavigate('discover')}
          onOpenMarketplace={() => onNavigate('marketplace')}
          notificationTarget={notificationTarget !== null && (notificationTarget.type === 'post' || notificationTarget.type === 'story') ? notificationTarget : null}
          onNotificationTargetConsumed={onNotificationTargetConsumed}
        />
      );
    case 'discover':
      return (
        <DiscoverScreen
          onOpenMarketplace={() => onNavigate('marketplace')}
          onOpenNotifications={() => onNavigate('notifications')}
          notificationTarget={notificationTarget !== null && notificationTarget.type === 'group' ? notificationTarget : null}
          onNotificationTargetConsumed={onNotificationTargetConsumed}
        />
      );
    case 'messages':
      return <MessagesScreen />;
    case 'me':
      return (
        <MeScreen
          onOpenNotificationPreferences={() => onNavigate('notificationPreferences')}
          onOpenNotificationTarget={onOpenNotificationTarget}
        />
      );
    case 'notificationPreferences':
      return <NotificationPreferencesScreen onBack={onBack} />;
    case 'notifications':
      return <NotificationsScreen onBack={onBack} onOpenAccount={() => onNavigate('me')} onOpenTarget={onOpenNotificationTarget} />;
    case 'marketplace':
      return <MarketplaceScreen onBack={onBack} onOpenSellerCentre={() => onNavigate('sellerCentre')} />;
    case 'sellerCentre':
      return <SellerCentreScreen onBack={onBack} onOpenMarketplace={() => onNavigate('marketplace')} />;
  }
}

export interface AppShellProps {
  readonly state: NavState;
  readonly onSelectTab: (tab: TabKey) => void;
  readonly onNavigate: (route: RouteId) => void;
  readonly onBack: () => void;
  readonly notificationTarget?: PendingNotificationTarget | null;
  readonly onNotificationTargetConsumed?: () => void;
  readonly onOpenNotificationTarget?: (target: { readonly type: string; readonly id: string }) => void;
}

export function AppShell({
  state,
  onSelectTab,
  onNavigate,
  onBack,
  notificationTarget = null,
  onNotificationTargetConsumed = () => undefined,
  onOpenNotificationTarget = () => undefined,
}: AppShellProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={styles.content}>
        <RouteContent
          route={underlyingRoute(state)}
          onNavigate={onNavigate}
          onBack={onBack}
          notificationTarget={notificationTarget}
          onNotificationTargetConsumed={onNotificationTargetConsumed}
          onOpenNotificationTarget={onOpenNotificationTarget}
        />
      </View>
      <TabBar active={state.overlay ?? state.tab} onSelect={onSelectTab} />
      {state.overlay === 'create' ? <CreateSheet onClose={onBack} /> : null}
    </View>
  );
}

export interface AppProps {
  readonly initialUrl?: string;
}

/** Web preview/test host. Native routes use Expo Router and the same route contract. */
export function App({ initialUrl }: AppProps = {}) {
  const [state, setState] = useState<NavState>(() => {
    if (initialUrl === undefined) return initialNavState;
    return navigateToDeepLink(initialNavState, initialUrl) ?? initialNavState;
  });
  const [notificationTarget, setNotificationTarget] = useState<PendingNotificationTarget | null>(null);
  const handleSelectTab = useCallback((tab: TabKey) => {
    setState((current) => navigate(current, tab));
  }, []);
  const handleNavigate = useCallback((route: RouteId) => {
    setState((current) => navigate(current, route));
  }, []);
  const handleBack = useCallback(() => {
    setState((current) => goBack(current) ?? current);
  }, []);
  const handleOpenNotificationTarget = useCallback((target: { readonly type: string; readonly id: string }) => {
    if (target.type !== 'post' && target.type !== 'story' && target.type !== 'group') return;
    setNotificationTarget({ type: target.type, id: target.id });
    setState((current) => navigate(current, target.type === 'group' ? 'discover' : 'home'));
  }, []);
  const handleNotificationTargetConsumed = useCallback(() => setNotificationTarget(null), []);

  return (
    <ThemeProvider mode="light">
      <SafeAreaProvider>
        <AppShell
          state={state}
          onSelectTab={handleSelectTab}
          onNavigate={handleNavigate}
          onBack={handleBack}
          notificationTarget={notificationTarget}
          onNotificationTargetConsumed={handleNotificationTargetConsumed}
          onOpenNotificationTarget={handleOpenNotificationTarget}
        />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, minHeight: 0 }, content: { flex: 1, minHeight: 0 } });

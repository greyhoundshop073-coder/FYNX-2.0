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

interface RouteContentProps {
  readonly route: BaseRouteId;
  readonly onNavigate: (route: RouteId) => void;
  readonly onBack: () => void;
}

/** One destination per implemented route id; every visible action resolves to a real route. */
function RouteContent({ route, onNavigate, onBack }: RouteContentProps) {
  switch (route) {
    case 'home':
      return (
        <HomeScreen
          onOpenMarketplace={() => onNavigate('marketplace')}
          onOpenNotifications={() => onNavigate('notifications')}
          onOpenCreate={() => onNavigate('create')}
          onOpenDiscover={() => onNavigate('discover')}
        />
      );
    case 'discover':
      return (
        <DiscoverScreen
          onOpenMarketplace={() => onNavigate('marketplace')}
          onOpenNotifications={() => onNavigate('notifications')}
        />
      );
    case 'messages':
      return <MessagesScreen />;
    case 'me':
      return <MeScreen onOpenNotificationPreferences={() => onNavigate('notificationPreferences')} />;
    case 'notificationPreferences':
      return <NotificationPreferencesScreen onBack={onBack} />;
    case 'notifications':
      return <NotificationsScreen onBack={onBack} onOpenAccount={() => onNavigate('me')} />;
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
}

export function AppShell({ state, onSelectTab, onNavigate, onBack }: AppShellProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={styles.content}>
        <RouteContent route={underlyingRoute(state)} onNavigate={onNavigate} onBack={onBack} />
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
  const handleSelectTab = useCallback((tab: TabKey) => {
    setState((current) => navigate(current, tab));
  }, []);
  const handleNavigate = useCallback((route: RouteId) => {
    setState((current) => navigate(current, route));
  }, []);
  const handleBack = useCallback(() => {
    setState((current) => goBack(current) ?? current);
  }, []);

  return (
    <ThemeProvider mode="light">
      <SafeAreaProvider>
        <AppShell state={state} onSelectTab={handleSelectTab} onNavigate={handleNavigate} onBack={handleBack} />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, minHeight: 0 }, content: { flex: 1, minHeight: 0 } });

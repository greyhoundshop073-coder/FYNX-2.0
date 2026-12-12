import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { TabKey } from '@fynx/design-tokens';
import { TabBar } from './components/TabBar';
import { CreateScreen } from './screens/CreateScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MarketplaceScreen } from './screens/MarketplaceScreen';
import { MeScreen } from './screens/MeScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { SellerCentreScreen } from './screens/SellerCentreScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';
import {
  activeRoute,
  goBack,
  initialNavState,
  navigate,
  navigateToDeepLink,
  type NavState,
} from './navigation/navigator';
import { isTabRoute, type RouteId } from './navigation/paths';

interface RouteContentProps {
  readonly route: RouteId;
  readonly onNavigate: (route: RouteId) => void;
  readonly onBack: () => void;
}

/**
 * One destination per route id. Every visible control on these screens resolves
 * through `onNavigate`, so a button can only exist if its destination does.
 */
function RouteContent({ route, onNavigate, onBack }: RouteContentProps) {
  switch (route) {
    case 'home':
      return <HomeScreen onOpenMarketplace={() => onNavigate('marketplace')} onOpenNotifications={() => onNavigate('notifications')} />;
    case 'discover':
      return <DiscoverScreen onOpenMarketplace={() => onNavigate('marketplace')} />;
    case 'create':
      return <CreateScreen />;
    case 'messages':
      return <MessagesScreen />;
    case 'me':
      return <MeScreen onOpenNotifications={() => onNavigate('notifications')} />;
    case 'marketplace':
      return (
        <MarketplaceScreen
          onBack={onBack}
          onOpenSellerCentre={() => onNavigate('sellerCentre')}
        />
      );
    case 'sellerCentre':
      return (
        <SellerCentreScreen onBack={onBack} onOpenMarketplace={() => onNavigate('marketplace')} />
      );
    case 'notifications':
      return <NotificationsScreen onBack={onBack} onOpenAccount={() => onNavigate('me')} />;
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
        <RouteContent route={activeRoute(state)} onNavigate={onNavigate} onBack={onBack} />
      </View>
      {isTabRoute(activeRoute(state)) ? <TabBar active={state.tab} onSelect={onSelectTab} /> : null}
    </View>
  );
}

export interface AppProps {
  /** Cold-start deep link, e.g. `fynx://discover/marketplace/seller-centre`. */
  readonly initialUrl?: string;
}

/**
 * Web preview and test host for the shell. The native binary uses the Expo
 * Router tree in `app/`; both hosts drive the same navigator, screens and
 * tokens, and the route-parity test keeps the two in step.
 */
export function App({ initialUrl }: AppProps = {}) {
  const [state, setState] = useState<NavState>(() => {
    if (initialUrl === undefined) {
      return initialNavState;
    }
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
        <AppShell
          state={state}
          onSelectTab={handleSelectTab}
          onNavigate={handleNavigate}
          onBack={handleBack}
        />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

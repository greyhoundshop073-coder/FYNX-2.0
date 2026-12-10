import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { tabs, type TabKey } from '@fynx/design-tokens';
import { TabBar } from './components/TabBar';
import { CreateScreen } from './screens/CreateScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MeScreen } from './screens/MeScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { ThemeProvider } from './theme/ThemeProvider';
import { useTheme } from './theme/ThemeProvider';

export interface AppShellProps {
  readonly initialTab?: TabKey;
}

function activeScreen(tab: TabKey) {
  switch (tab) {
    case 'home':
      return <HomeScreen />;
    case 'discover':
      return <DiscoverScreen />;
    case 'create':
      return <CreateScreen />;
    case 'messages':
      return <MessagesScreen />;
    case 'me':
      return <MeScreen />;
  }
}

/**
 * The shell owns exactly three things: the safe-area frame, the active tab and
 * the tab bar. Screens own their own content, which keeps the five-tab decision
 * in one place.
 */
export function AppShell({ initialTab = 'home' }: AppShellProps) {
  const [active, setActive] = useState<TabKey>(tabs.includes(initialTab) ? initialTab : 'home');
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={{ height: insets.top, backgroundColor: colors.mirrorStart }} />
      <View style={styles.body}>{activeScreen(active)}</View>
      <TabBar active={active} onSelect={setActive} />
    </View>
  );
}

export function App() {
  return (
    <ThemeProvider mode="light">
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
});

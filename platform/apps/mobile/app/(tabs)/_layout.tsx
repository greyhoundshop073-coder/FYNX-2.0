import { Tabs, useRouter } from 'expo-router';
import { tabs, type TabKey } from '@fynx/design-tokens';
import { TabBar } from '../../src/components/TabBar';
import { paths } from '../../src/navigation/paths';

/**
 * The five approved tabs, rendered with the shared TabBar so the native binary
 * and the preview cannot diverge. Marketplace is deliberately absent: it is a
 * stack destination inside Discover.
 */
export default function TabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state }) => {
        const name = state.routes[state.index]?.name ?? '';
        const active = (tabs as readonly string[]).includes(name) ? (name as TabKey) : 'home';
        return <TabBar active={active} onSelect={(tab) => router.navigate(paths[tab])} />;
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen key={tab} name={tab} options={{ title: tab }} />
      ))}
    </Tabs>
  );
}

import { Tabs, usePathname, useRouter } from 'expo-router';
import { tabs, type TabKey } from '@fynx/design-tokens';
import { TabBar } from '../../src/components/TabBar';
import { paths, type StackTabKey } from '../../src/navigation/paths';
import { tabFromPath } from '../../src/navigation/navigator';

/**
 * Four stack tabs plus the fifth Create action. Create is presented as a modal
 * sheet above the tab navigator; Marketplace remains nested inside Discover.
 */
export default function TabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const active: TabKey = pathname === paths.create ? 'create' : tabFromPath(pathname) ?? 'home';
  const stackTabs = tabs.filter((tab): tab is StackTabKey => tab !== 'create');

  const selectTab = (tab: TabKey) => {
    if (tab === 'create') {
      router.push(paths.create);
      return;
    }
    router.navigate(paths[tab]);
  };

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <TabBar active={active} onSelect={selectTab} />}
    >
      {stackTabs.map((tab) => (
        <Tabs.Screen key={tab} name={tab} options={{ title: tab }} />
      ))}
    </Tabs>
  );
}

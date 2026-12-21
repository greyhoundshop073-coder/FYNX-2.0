import { useLocalSearchParams, useRouter } from 'expo-router';
import { paths } from '../../src/navigation/paths';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { resolveHomeFeedMode, type HomeFeedMode } from '../../src/navigation/home-feed';

export default function HomeRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ feed?: string | string[] }>();
  const feedMode = resolveHomeFeedMode(params.feed);
  const handleFeedModeChange = (mode: HomeFeedMode) => {
    router.setParams({ feed: mode === 'following' ? 'following' : undefined });
  };
  return (
    <HomeScreen
      onOpenNotifications={() => router.navigate(paths.notifications)}
      onOpenCreate={() => router.navigate(paths.create)}
      onOpenDiscover={() => router.navigate(paths.discover)}
      onOpenMarketplace={() => router.navigate(paths.marketplace)}
      feedMode={feedMode}
      onFeedModeChange={handleFeedModeChange}
    />
  );
}

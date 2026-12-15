import { useRouter } from 'expo-router';
import { paths } from '../../src/navigation/paths';
import { HomeScreen } from '../../src/screens/HomeScreen';

export default function HomeRoute() {
  const router = useRouter();
  return (
    <HomeScreen
      onOpenMarketplace={() => router.navigate(paths.marketplace)}
      onOpenNotifications={() => router.navigate(paths.notifications)}
      onOpenCreate={() => router.navigate(paths.create)}
      onOpenDiscover={() => router.navigate(paths.discover)}
    />
  );
}

import { useRouter } from 'expo-router';
import { paths } from '../../../src/navigation/paths';
import { DiscoverScreen } from '../../../src/screens/DiscoverScreen';

export default function DiscoverRoute() {
  const router = useRouter();
  return (
    <DiscoverScreen
      onOpenMarketplace={() => router.navigate(paths.marketplace)}
      onOpenNotifications={() => router.navigate(paths.notifications)}
    />
  );
}

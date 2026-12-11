import { useRouter } from 'expo-router';
import { paths } from '../../../src/navigation/paths';
import { MarketplaceScreen } from '../../../src/screens/MarketplaceScreen';

/**
 * /discover/marketplace — a stack destination inside Discover, not a tab.
 * Back falls back to Discover so the header control is never inert.
 */
export default function MarketplaceRoute() {
  const router = useRouter();
  return (
    <MarketplaceScreen
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace(paths.discover);
      }}
      onOpenSellerCentre={() => router.navigate(paths.sellerCentre)}
    />
  );
}

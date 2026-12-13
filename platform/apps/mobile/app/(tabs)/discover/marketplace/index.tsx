import { useRouter } from 'expo-router';
import { paths } from '../../../../src/navigation/paths';
import { MarketplaceScreen } from '../../../../src/screens/MarketplaceScreen';

/** /discover/marketplace is a child of the Discover tab stack, not a root screen. */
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

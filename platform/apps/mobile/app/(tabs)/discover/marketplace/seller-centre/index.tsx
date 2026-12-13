import { useRouter } from 'expo-router';
import { paths } from '../../../../../src/navigation/paths';
import { SellerCentreScreen } from '../../../../../src/screens/SellerCentreScreen';

/** Seller Centre is nested under Marketplace inside the Discover tab stack. */
export default function SellerCentreRoute() {
  const router = useRouter();
  return (
    <SellerCentreScreen
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace(paths.marketplace);
      }}
      onOpenMarketplace={() => router.replace(paths.marketplace)}
    />
  );
}

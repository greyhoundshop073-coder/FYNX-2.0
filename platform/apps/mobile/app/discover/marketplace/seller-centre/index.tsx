import { useRouter } from 'expo-router';
import { paths } from '../../../../src/navigation/paths';
import { SellerCentreScreen } from '../../../../src/screens/SellerCentreScreen';

/**
 * /discover/marketplace/seller-centre — Seller Centre lives inside Marketplace.
 * Back returns to Marketplace, never to a tab.
 */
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

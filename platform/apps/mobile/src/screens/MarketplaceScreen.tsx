import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';

export interface MarketplaceScreenProps {
  /** Real back navigation: pops to the screen the user came from. */
  readonly onBack: () => void;
  /** Seller Centre is a subordinate destination of Marketplace, never a tab. */
  readonly onOpenSellerCentre: () => void;
}

/**
 * Marketplace lives inside Discover (`/discover/marketplace`). Checkout and
 * payment actions are absent rather than disabled-looking, because the financial
 * capabilities are gated (DEC-020) and an action that cannot work must not be
 * presented as if it could.
 */
export function MarketplaceScreen({ onBack, onOpenSellerCentre }: MarketplaceScreenProps) {
  return (
    <Screen
      title="Marketplace"
      subtitle="Inside Discover · Seller Centre is managed from here"
      onBack={onBack}
      backLabel="Discover"
    >
      <ScreenState
        kind="empty"
        title="No listings yet"
        description="Categories, products and shops appear once real sellers publish listings. No sample catalogue is shown."
      />
      <Card
        title="Seller Centre"
        description="Listings, inventory and orders. Seller Centre sits inside Marketplace so sellers keep the same five-tab shell."
        actionLabel="Open Seller Centre"
        onAction={onOpenSellerCentre}
        badge="CORE"
      />
      <Card
        title="Checkout and payments"
        description="Buying, funding, escrow and payouts stay gated until provider and legal approvals exist."
        badge="Gated"
        gated
      />
    </Screen>
  );
}

import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';

export interface SellerCentreScreenProps {
  /** Back returns to Marketplace, the parent destination. */
  readonly onBack: () => void;
  /** Sibling navigation within Marketplace, wired to a real route change. */
  readonly onOpenMarketplace: () => void;
}

/**
 * Seller Centre lives at `/discover/marketplace/seller-centre`: inside
 * Marketplace, inside Discover. It is never a bottom tab, and Back always lands
 * on Marketplace rather than on a parentless screen.
 */
export function SellerCentreScreen({ onBack, onOpenMarketplace }: SellerCentreScreenProps) {
  return (
    <Screen
      title="Seller Centre"
      subtitle="Inside Marketplace"
      onBack={onBack}
      backLabel="Marketplace"
    >
      <ScreenState
        kind="empty"
        title="No seller account connected"
        description="Listing, inventory and order tools appear once a business profile and seller onboarding exist. No placeholder orders are shown."
      />
      <Card
        title="Back to Marketplace"
        description="Marketplace is the parent destination of Seller Centre."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
      />
      <Card
        title="Payouts"
        description="Seller payouts stay gated with the other financial capabilities (DEC-020)."
        badge="Gated"
        gated
      />
    </Screen>
  );
}

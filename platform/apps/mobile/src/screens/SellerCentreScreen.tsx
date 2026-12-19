import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SectionHeading } from '../components/DiscoveryFrame';
import { Screen } from '../shell/Screen';

export interface SellerCentreScreenProps {
  /** Back returns to Marketplace, the parent destination. */
  readonly onBack: () => void;
  /** Sibling navigation within Marketplace, wired to a real route change. */
  readonly onOpenMarketplace: () => void;
}

export function SellerCentreScreen({ onBack, onOpenMarketplace }: SellerCentreScreenProps) {
  return (
    <Screen title="Seller Centre" subtitle="Inside Marketplace" onBack={onBack} backLabel="Marketplace">
      <ScreenState
        kind="gated"
        title="No seller account connected"
        description="Seller tools become available after a business profile and seller onboarding are completed. No placeholder orders or sales are shown."
      />

      <SectionHeading title="Shop setup" />
      <Card
        title="Business profile"
        description="Your shop identity, policies, service area and fulfilment preferences will be managed here after seller onboarding."
        badge="Not connected"
      />

      <SectionHeading title="Seller tools" />
      <Card title="Add Product" description="Create a listing with verified details, stock, variants and approved media." badge="Requires seller setup" />
      <Card title="Manage Products" description="Review and update your own published listings and inventory." badge="Requires seller setup" />
      <Card title="Manage Orders" description="View real buyer orders and seller fulfilment tasks." badge="Requires seller setup" />
      <Card title="Store Settings" description="Manage shop identity, policies, delivery coverage and pickup options." badge="Requires seller setup" />

      <SectionHeading title="Operations" />
      <Card title="Sales overview" description="Verified sales totals and trends will appear after real orders exist." badge="No data" />
      <Card title="Order summary" description="Pending, processing and completed order counts will come from the seller's real order records." badge="No data" />
      <Card title="Product inventory" description="Stock and low-inventory notices will appear after listings are created." badge="No data" />
      <Card title="Customer activity" description="Buyer messages, reviews and questions will appear here when those records exist." badge="No data" />

      <Card
        title="Payouts"
        description="Seller payouts remain gated under DEC-020. No payout action is available."
        badge="Gated"
      />
      <Card
        title="Back to Marketplace"
        description="Marketplace remains the parent destination of Seller Centre."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
      />
    </Screen>
  );
}

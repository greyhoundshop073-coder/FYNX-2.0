import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { Screen } from '../shell/Screen';

export interface DiscoverScreenProps {
  /** Marketplace is a prominent destination inside Discover. */
  readonly onOpenMarketplace: () => void;
}

/**
 * Discover renders the approved VIS-02 composition. Marketplace is prominent
 * and Seller Centre lives inside Marketplace — the two structural decisions
 * from Phase 1 that must not drift — so Discover exposes no Seller Centre entry
 * of its own. Every other discovery surface keeps its place in the order and
 * states honestly that it has no canonical content yet.
 */
export function DiscoverScreen({ onOpenMarketplace }: DiscoverScreenProps) {
  return (
    <Screen title="Discover" subtitle="Search, trends, people and Marketplace">
      <SearchField />

      <Card
        title="Marketplace"
        description="Browse listings, categories and shops. Checkout and payments stay gated until the provider and legal approvals exist."
        nestedLabel="Seller Centre"
        nestedDescription="Lives inside Marketplace: listings, inventory and orders for sellers."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
        badge="CORE"
      />

      <Section title="Trending topics">
        <ScreenState
          kind="empty"
          title="Nothing to discover yet"
          description="Trends, creators and products appear once real content exists. No placeholder posts are shown."
        />
      </Section>

      <Section title="Reels and Live">
        <ScreenState
          kind="gated"
          title="Video discovery is not connected yet"
          description="Short video and Live need the media service before tiles can play. No static placeholder tiles are drawn."
        />
      </Section>

      <Section title="Creators and people">
        <ScreenState
          kind="empty"
          title="No creators to show yet"
          description="Creator and people cards appear here when real public profiles exist."
        />
      </Section>

      <Section title="Nearby businesses">
        <ScreenState
          kind="empty"
          title="No nearby businesses yet"
          description="Nearby shops appear once real businesses publish a location and public shopfront."
        />
      </Section>

      <Section title="Curated collections">
        <ScreenState
          kind="empty"
          title="No collections yet"
          description="Curated products and collections appear when real listings exist. Prices shown later come from the canonical listing."
        />
      </Section>

      <Section title="Ask AI">
        <ScreenState
          kind="gated"
          title="AI Assistant is not connected yet"
          description="Contextual AI help stays in the product direction. No suggestions are shown until the AI service is approved and connected."
        />
      </Section>
    </Screen>
  );
}

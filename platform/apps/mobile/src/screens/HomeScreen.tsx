import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';

export interface HomeScreenProps {
  /** Contextual Marketplace entry point; routing is owned by the navigation task. */
  readonly onOpenMarketplace?: () => void;
}

export function HomeScreen({ onOpenMarketplace }: HomeScreenProps) {
  return (
    <Screen title="Home" subtitle="Connect. Discover. Trade.">
      <ScreenState
        kind="empty"
        title="Your feed starts here"
        description="Posts from the people and shops you follow will appear here. Nothing is shown until real accounts and posts exist."
      />
      <Card
        title="Marketplace"
        description="Marketplace is a destination inside Discover. This is a contextual entry point from Home."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
      />
    </Screen>
  );
}

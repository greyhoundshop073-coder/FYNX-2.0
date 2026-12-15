<<<<<<< HEAD
import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { Screen } from '../shell/Screen';
=======
import { ScrollView, StyleSheet, View } from 'react-native';
import { space } from '@fynx/design-tokens';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
>>>>>>> pr69

export interface DiscoverScreenProps {
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
}

<<<<<<< HEAD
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
=======
/** Discover follows VIS-02 section order and keeps Marketplace inside its own route stack. */
export function DiscoverScreen({ onOpenMarketplace, onOpenNotifications }: DiscoverScreenProps) {
  return (
    <DiscoveryFrame title="Discover" searchPlaceholder="Search Marketplace, creators, trends..." onOpenNotifications={onOpenNotifications}>
      <View style={styles.section}>
        <SectionHeading title="Marketplace" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <CategoryChip label="All" />
          <CategoryChip label="Marketplace" selected onPress={onOpenMarketplace} />
          <CategoryChip label="Fashion" />
          <CategoryChip label="Beauty" />
          <CategoryChip label="Tech" />
          <CategoryChip label="Home & Art" />
        </ScrollView>
      </View>
>>>>>>> pr69

      <View style={styles.section}>
        <SectionHeading title="Trending Topics" />
        <EmptyCollectionState compact title="Topics are not available yet"
          description="Trending topics will be based on public, aggregated activity—not private messages or personal searches." />
      </View>

<<<<<<< HEAD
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
=======
      <View style={styles.section}>
        <SectionHeading title="Trending Reels & Live" />
        <EmptyCollectionState title="No public reels or live sessions yet"
          description="Creator videos and live sessions will appear here when published content and moderation services are connected." />
      </View>

      <View style={styles.section}>
        <SectionHeading title="Nearby Businesses & Shops" />
        <EmptyCollectionState compact title="Nearby shops are not available yet"
          description="Only verified public shop profiles and permission-safe location results will appear here." />
      </View>

      <View style={styles.section}>
        <SectionHeading title="Curated Collections & Picks" />
        <EmptyCollectionState title="Curated picks are not available yet"
          description="Product collections, seller details, ratings and prices will be shown only when sourced from verified marketplace records." />
      </View>
    </DiscoveryFrame>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  chipRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
});
>>>>>>> pr69

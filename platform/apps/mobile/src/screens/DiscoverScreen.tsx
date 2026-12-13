import { ScrollView, StyleSheet, View } from 'react-native';
import { space } from '@fynx/design-tokens';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';

export interface DiscoverScreenProps {
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
}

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

      <View style={styles.section}>
        <SectionHeading title="Trending Topics" />
        <EmptyCollectionState compact title="Topics are not available yet"
          description="Trending topics will be based on public, aggregated activity—not private messages or personal searches." />
      </View>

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

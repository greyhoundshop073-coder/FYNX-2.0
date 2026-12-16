import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { radius, space } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { CategoryChip, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface MarketplaceScreenProps {
  /** Real back navigation: pops to the screen the user came from. */
  readonly onBack: () => void;
  /** Seller Centre is a subordinate destination of Marketplace, never a tab. */
  readonly onOpenSellerCentre: () => void;
}

const marketplaceCategories = ['All', 'Fashion', 'Beauty', 'Tech', 'Home & Art', 'Food & Dining'];

export function MarketplaceScreen({ onBack, onOpenSellerCentre }: MarketplaceScreenProps) {
  const { colors } = useTheme();
  const [category, setCategory] = useState('All');

  return (
    <Screen title="Marketplace" subtitle="Browse shops and listings" onBack={onBack} backLabel="Discover">
      <View style={[styles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
        <TextInput
          accessibilityLabel="Search Marketplace"
          accessibilityHint="Marketplace search will be enabled when verified listing search is available."
          editable={false}
          placeholder="Search products, shops and categories"
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
      </View>

      <SectionHeading title="Categories" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {marketplaceCategories.map((item) => (
          <CategoryChip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
        ))}
      </ScrollView>

      <SectionHeading title="Featured and nearby shops" />
      <EmptyCollectionState
        title="No verified shops yet"
        description="Shop profiles will appear when real sellers complete business setup and publish their shop."
      />

      <SectionHeading title="Curated collections and products" />
      <EmptyCollectionState
        title={category === 'All' ? 'No listings yet' : 'No listings in this category yet'}
        description="Products, prices, stock and seller details will be shown only from verified Marketplace records. No sample catalogue is shown."
      />

      <Card
        title="Seller Centre"
        description="Manage listings, inventory and orders from the seller workspace inside Marketplace."
        actionLabel="Open Seller Centre"
        onAction={onOpenSellerCentre}
        badge="CORE"
      />
      <Card
        title="Checkout and payments"
        description="Checkout, custody, escrow and payouts remain gated until the required provider and legal approvals exist."
        badge="Gated"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: space.md },
  searchInput: { minHeight: 44, fontSize: 15, paddingVertical: space.xs },
  categories: { alignItems: 'center', gap: space.sm, paddingRight: space.sm },
});

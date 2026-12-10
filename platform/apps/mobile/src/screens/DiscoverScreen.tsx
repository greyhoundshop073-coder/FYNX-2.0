import { StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface DiscoverScreenProps {
  /** Marketplace is a prominent destination inside Discover. */
  readonly onOpenMarketplace: () => void;
}

/**
 * Marketplace is prominent inside Discover, and Seller Centre lives inside
 * Marketplace — the two structural decisions from Phase 1 that must not drift.
 * Seller Centre therefore has no entry point of its own here: it is reached
 * through `/discover/marketplace`, which keeps it inside its parent.
 */
export function DiscoverScreen({ onOpenMarketplace }: DiscoverScreenProps) {
  const { colors } = useTheme();

  return (
    <Screen title="Discover" subtitle="Search, trends, people and Marketplace">
      <TextInput
        accessibilityLabel="Search FYNX"
        placeholder="Search people, posts and products"
        placeholderTextColor={colors.textSecondary}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        editable={false}
        style={[
          styles.search,
          { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary },
        ]}
      />
      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.note, { color: colors.textSecondary }]}
      >
        Search activates when the discovery API is connected. It is disabled rather than returning
        fabricated results.
      </Text>

      <Card
        title="Marketplace"
        description="Browse listings, categories and shops. Checkout and payments stay gated until the provider and legal approvals exist."
        nestedLabel="Seller Centre"
        nestedDescription="Lives inside Marketplace: listings, inventory and orders for sellers."
        actionLabel="Open Marketplace"
        onAction={onOpenMarketplace}
        badge="CORE"
      />

      <ScreenState
        kind="empty"
        title="Nothing to discover yet"
        description="Trends, creators and products appear once real content exists. No placeholder posts are shown."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    fontSize: typography.body.fontSize,
  },
  note: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    marginTop: -space.sm,
  },
});

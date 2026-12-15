import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { ScreenState } from '../components/ScreenState';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface HomeScreenProps {
  /** Contextual Marketplace entry point; resolves to `/discover/marketplace`. */
  readonly onOpenMarketplace: () => void;
}

/**
 * Home renders the approved VIS-01 top-to-bottom composition. Every section is
 * present so the hierarchy matches the reference, and each one shows an honest
 * empty or gated state until the canonical data behind it exists: no invented
 * stories, businesses, posts, products, prices or engagement. The Marketplace
 * shortcut is the single control that opens `/discover/marketplace`.
 */
export function HomeScreen({ onOpenMarketplace }: HomeScreenProps) {
  const { colors } = useTheme();

  return (
    <Screen title="Home" subtitle="Connect. Discover. Trade.">
      <SearchField />

      <Section title="Stories">
        <ScreenState
          kind="empty"
          title="No stories yet"
          description="Stories from the people and shops you follow appear here once real accounts exist."
        />
      </Section>

      <Section title="AI Assistant">
        <ScreenState
          kind="gated"
          title="AI Assistant is not connected yet"
          description="AI assistance stays part of the product direction. No assistant replies are shown until the AI service is approved and connected."
        />
      </Section>

      <Section
        title="Shortcuts"
        description="Marketplace is a destination inside Discover. This is a contextual entry point from Home."
      >
        <View style={styles.chipRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Marketplace"
            onPress={onOpenMarketplace}
            style={({ pressed }) => [
              styles.chip,
              {
                borderColor: colors.accent,
                backgroundColor: colors.accent,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.chipText, { color: colors.textOnAccent }]}
            >
              Marketplace
            </Text>
          </Pressable>
        </View>
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.note, { color: colors.textSecondary }]}
        >
          Category shortcuts appear once Marketplace categories exist. No category chip is shown
          before then.
        </Text>
      </Section>

      <Section title="Featured Local Businesses">
        <ScreenState
          kind="empty"
          title="No businesses to feature yet"
          description="Local shops and businesses appear here when real sellers create profiles."
        />
      </Section>

      <Section title="Feed">
        <ScreenState
          kind="empty"
          title="Your feed starts here"
          description="Posts from the people and shops you follow will appear here. Nothing is shown until real accounts and posts exist."
        />
      </Section>

      <Section title="Handpicked Marketplace products">
        <ScreenState
          kind="empty"
          title="No products to show yet"
          description="Product cards keep the canonical listing name and current price once listings exist. Checkout stays gated until the provider and legal approvals exist."
        />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  chip: {
    minHeight: 48,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
  note: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});

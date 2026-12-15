<<<<<<< HEAD
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { ScreenState } from '../components/ScreenState';
import { SearchField } from '../components/SearchField';
import { Section } from '../components/Section';
import { Screen } from '../shell/Screen';
=======
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { AssistantOverlay } from '../components/AssistantOverlay';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
>>>>>>> pr69
import { useTheme } from '../theme/ThemeProvider';

export interface HomeScreenProps {
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
  readonly onOpenCreate: () => void;
  readonly onOpenDiscover: () => void;
}

<<<<<<< HEAD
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
=======
/** Home follows VIS-01 order and uses truthful empty states until real records are available. */
export function HomeScreen({ onOpenMarketplace, onOpenNotifications, onOpenCreate, onOpenDiscover }: HomeScreenProps) {
  const { colors } = useTheme();
  const [assistantVisible, setAssistantVisible] = useState(false);

  return (
    <DiscoveryFrame title="Home" searchPlaceholder="Search products, creators, stores..." onOpenNotifications={onOpenNotifications}>
      <View style={styles.section}>
        <SectionHeading title="Stories" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storyRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Create your story" onPress={onOpenCreate} style={styles.storyItem}>
            <View style={[styles.storyRing, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
              <Text style={[styles.storyPlus, { color: colors.textPrimary }]}>+</Text>
            </View>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.storyLabel, { color: colors.textPrimary }]}>My Story</Text>
          </Pressable>
          <View style={[styles.storyEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.storyEmptyText, { color: colors.textSecondary }]}>
              No stories yet
            </Text>
          </View>
        </ScrollView>
      </View>

      <View style={[styles.aiCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
        <View style={[styles.aiOrb, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}>
          <Text accessible={false} style={[styles.aiOrbText, { color: colors.textPrimary }]}>✦</Text>
        </View>
        <View style={styles.aiCopy}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.aiTitle, { color: colors.textPrimary }]}>FYNX AI Assistant</Text>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.aiDescription, { color: colors.textSecondary }]}>
            Your assistant for discovery is being prepared.
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Ask AI" onPress={() => setAssistantVisible(true)}
          style={({ pressed }) => [styles.aiAction, { backgroundColor: colors.accent, opacity: pressed ? 0.72 : 1 }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.aiActionText, { color: colors.textOnAccent }]}>Ask AI</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <CategoryChip label="Marketplace" selected onPress={onOpenMarketplace} />
          <CategoryChip label="Fashion" />
          <CategoryChip label="Beauty" />
          <CategoryChip label="Tech & Gadgets" />
          <CategoryChip label="Food & Dining" />
          <CategoryChip label="Live Shows" />
        </ScrollView>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Featured Local Businesses" actionLabel="See All" onAction={onOpenDiscover} />
        <EmptyCollectionState compact title="Local businesses will appear here"
          description="Verified shop profiles and their images will be shown when real business records are available." />
      </View>

      <View style={styles.section}>
        <View
          accessible
          accessibilityLabel="Public feed: no public posts yet"
          style={[styles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}
        >
          <View style={[styles.feedMedia, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedMediaText, { color: colors.textSecondary }]}>
              No public posts yet
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Marketplace · Handpicked for You" />
        <EmptyCollectionState compact title="Curated picks are not available yet"
          description="Real product cards, prices and Quick Add actions appear when verified listings and the cart service are connected." />
      </View>
      <AssistantOverlay visible={assistantVisible} onClose={() => setAssistantVisible(false)} />
    </DiscoveryFrame>
>>>>>>> pr69
  );
}

const styles = StyleSheet.create({
<<<<<<< HEAD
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
=======
  section: { gap: space.sm },
  storyRow: { alignItems: 'center', gap: space.md, paddingRight: space.sm },
  storyItem: { width: 60, alignItems: 'center', gap: space.xxs },
  storyRing: { width: 48, height: 48, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  storyPlus: { fontSize: 28, lineHeight: 32, fontWeight: '400' },
  storyLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  storyEmpty: { minHeight: 48, maxWidth: 180, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.sm, justifyContent: 'center' },
  storyEmptyText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  aiCard: { minHeight: 64, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', padding: space.sm, gap: space.sm },
  aiOrb: { width: 36, height: 36, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  aiOrbText: { fontSize: 21, lineHeight: 26 },
  aiCopy: { flex: 1, gap: space.xxs },
  aiTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  aiDescription: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  aiAction: { minHeight: 48, borderRadius: radius.pill, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center' },
  aiActionText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  chipRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
  feedCard: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.sm, gap: space.sm },
  feedMedia: { width: '100%', aspectRatio: 2.35, minHeight: 120, maxHeight: 156, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', padding: space.md },
  feedMediaText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
>>>>>>> pr69
});

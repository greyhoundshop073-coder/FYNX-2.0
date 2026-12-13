import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
import { useTheme } from '../theme/ThemeProvider';

export interface HomeScreenProps {
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
  readonly onOpenCreate: () => void;
}

/** Home follows VIS-01 order and uses truthful empty states until real records are available. */
export function HomeScreen({ onOpenMarketplace, onOpenNotifications, onOpenCreate }: HomeScreenProps) {
  const { colors } = useTheme();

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
              Stories from people and shops you follow will appear here.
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
            Your connected assistant will appear here when its approved service is configured.
          </Text>
        </View>
        <View style={[styles.comingSoon, { borderColor: colors.hairline }]}>
          <Text style={[styles.comingSoonText, { color: colors.textSecondary }]} >Planned</Text>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Explore" />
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
        <SectionHeading title="Featured Local Businesses" />
        <EmptyCollectionState compact title="Local businesses will appear here"
          description="Verified shop profiles and their images will be shown when real business records are available." />
      </View>

      <View style={styles.section}>
        <SectionHeading title="From the FYNX community" />
        <View style={[styles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedTitle, { color: colors.textPrimary }]}>
            Your feed starts here
          </Text>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedDescription, { color: colors.textSecondary }]}>
            Posts from creators and people you follow will appear here. FYNX will not invent posts, likes or view counts.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title="Marketplace · Handpicked for You" />
        <EmptyCollectionState compact title="Curated picks are not available yet"
          description="Real product cards, prices and Quick Add actions appear when verified listings and the cart service are connected." />
      </View>
    </DiscoveryFrame>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  storyRow: { alignItems: 'center', gap: space.md, paddingRight: space.sm },
  storyItem: { width: 68, alignItems: 'center', gap: space.xxs },
  storyRing: { width: 56, height: 56, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  storyPlus: { fontSize: 28, lineHeight: 32, fontWeight: '400' },
  storyLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  storyEmpty: { minHeight: 72, maxWidth: 230, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, justifyContent: 'center' },
  storyEmptyText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  aiCard: { minHeight: 76, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', padding: space.md, gap: space.md },
  aiOrb: { width: 42, height: 42, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  aiOrbText: { fontSize: 21, lineHeight: 26 },
  aiCopy: { flex: 1, gap: space.xxs },
  aiTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  aiDescription: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  comingSoon: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  comingSoonText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  chipRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
  feedCard: { minHeight: 150, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, justifyContent: 'center', gap: space.sm },
  feedTitle: { fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: typography.headline.weight },
  feedDescription: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
});

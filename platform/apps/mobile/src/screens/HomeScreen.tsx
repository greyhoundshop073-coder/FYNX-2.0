import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, touch, typography } from '@fynx/design-tokens';
import { AssistantOverlay } from '../components/AssistantOverlay';
import { DiscoveryFrame, SectionHeading } from '../components/DiscoveryFrame';
import { useTheme } from '../theme/ThemeProvider';
import type { HomeFeedMode } from '../navigation/home-feed';

type FeedMode = HomeFeedMode;

export interface HomeScreenProps {
  readonly onOpenNotifications: () => void;
  readonly onOpenCreate: () => void;
  readonly onOpenDiscover: () => void;
  /** Native route state is encoded in /home?feed=following. */
  readonly feedMode?: FeedMode;
  readonly onFeedModeChange?: (mode: FeedMode) => void;
}

/** Home is the social space: feed switching, Stories, Assistant and ordinary/shoppable posts. */
export function HomeScreen({ onOpenNotifications, onOpenCreate, onOpenDiscover, feedMode: controlledFeedMode, onFeedModeChange }: HomeScreenProps) {
  const { colors } = useTheme();
  const [assistantVisible, setAssistantVisible] = useState(false);
  const [localFeedMode, setLocalFeedMode] = useState<FeedMode>('for-you');
  const feedMode = controlledFeedMode ?? localFeedMode;
  const changeFeedMode = (nextMode: FeedMode) => {
    if (controlledFeedMode === undefined) setLocalFeedMode(nextMode);
    onFeedModeChange?.(nextMode);
  };

  const emptyFeedTitle = feedMode === 'following'
    ? 'No posts from people you follow yet'
    : 'No posts in your For You feed yet';
  const emptyFeedDescription = feedMode === 'following'
    ? 'Follow people and creators to see their updates here.'
    : 'Posts from people and creators will appear here as the social community grows.';

  return (
    <DiscoveryFrame title="Home" searchPlaceholder="Search products, creators, stores..." onOpenNotifications={onOpenNotifications} compactSearch>
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Choose your Home feed"
        style={[styles.feedSelector, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="For You feed"
          accessibilityState={{ selected: feedMode === 'for-you' }}
          onPress={() => changeFeedMode('for-you')}
          style={styles.feedOptionTouch}
        >
          <View style={[styles.feedOption, feedMode === 'for-you' && { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedOptionText, { color: colors.textPrimary }, feedMode === 'for-you' && styles.feedOptionTextSelected]}>For You</Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Following feed"
          accessibilityState={{ selected: feedMode === 'following' }}
          onPress={() => changeFeedMode('following')}
          style={styles.feedOptionTouch}
        >
          <View style={[styles.feedOption, feedMode === 'following' && { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedOptionText, { color: colors.textPrimary }, feedMode === 'following' && styles.feedOptionTextSelected]}>Following</Text>
          </View>
        </Pressable>
      </View>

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
          <View style={[styles.aiActionSurface, { backgroundColor: colors.accent }]}>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.aiActionText, { color: colors.textOnAccent }]}>Ask AI</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={[styles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedEmptyTitle, { color: colors.textPrimary }]}>
            {emptyFeedTitle}
          </Text>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.feedEmptyDescription, { color: colors.textSecondary }]}>
            {emptyFeedDescription}
          </Text>
          {feedMode === 'following' ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Discover people to follow" onPress={onOpenDiscover} style={styles.discoverAction}>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.discoverActionText, { color: colors.accent }]}>Discover people to follow</Text>
            </Pressable>
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel="Create a post" onPress={onOpenCreate} style={styles.discoverAction}>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.discoverActionText, { color: colors.accent }]}>Create a post</Text>
            </Pressable>
          )}
        </View>
      </View>
      <AssistantOverlay visible={assistantVisible} onClose={() => setAssistantVisible(false)} />
    </DiscoveryFrame>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  feedSelector: { minHeight: 44, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: space.xxs, flexDirection: 'row', gap: space.xxs },
  feedOptionTouch: { flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center', padding: space.xxs },
  feedOption: { width: '100%', minHeight: 30, borderRadius: radius.pill, borderWidth: 1, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  feedOptionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  feedOptionTextSelected: { fontWeight: '700' },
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
  aiAction: { minHeight: 44, minWidth: 76, borderRadius: radius.pill, paddingHorizontal: space.xs, justifyContent: 'center', alignItems: 'center' },
  aiActionSurface: { minHeight: 32, borderRadius: radius.pill, paddingHorizontal: space.sm, justifyContent: 'center', alignItems: 'center' },
  aiActionText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  feedCard: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.sm },
  feedEmptyTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  feedEmptyDescription: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  discoverAction: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  discoverActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
});

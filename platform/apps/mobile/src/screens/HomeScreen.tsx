import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, touch, typography } from '@fynx/design-tokens';
import { AssistantOverlay } from '../components/AssistantOverlay';
import { AssistantEntry } from '../components/AssistantEntry';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
import { useTheme } from '../theme/ThemeProvider';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { identityTokenStore } from '../security/identity-token-store';
import { listMarketplaceProducts, type MarketplaceProduct } from '../api/marketplace';
import { useContentFeed } from '../hooks/useContentFeed';
import { PostDetailPanel, StoriesStrip } from '../components/ContentSocialSurfaces';
import type { HomeFeedMode } from '../navigation/home-feed';

type FeedMode = HomeFeedMode;

export interface HomeScreenProps {
  readonly onOpenNotifications: () => void;
  readonly onOpenCreate: () => void;
  readonly onOpenDiscover: () => void;
  readonly onOpenMarketplace: () => void;
  /** Native route state is encoded in /home?feed=following. */
  readonly feedMode?: FeedMode;
  readonly onFeedModeChange?: (mode: FeedMode) => void;
  readonly notificationTarget?: { readonly type: 'post' | 'story'; readonly id: string } | null;
  readonly onNotificationTargetConsumed?: () => void;
}

/** Home is the social space: feed switching, Stories, Assistant and ordinary/shoppable posts. */
export function HomeScreen({ onOpenNotifications, onOpenCreate, onOpenDiscover, onOpenMarketplace, feedMode: controlledFeedMode, onFeedModeChange, notificationTarget = null, onNotificationTargetConsumed }: HomeScreenProps) {
  const { colors } = useTheme();
  const [assistantVisible, setAssistantVisible] = useState(false);
  const [localFeedMode, setLocalFeedMode] = useState<FeedMode>('for-you');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const feedMode = controlledFeedMode ?? localFeedMode;
  const identity = useIdentitySession();
  const signedIn = identity.state.phase === 'signed-in';
  const nativeSignedIn = Platform.OS !== 'web' && signedIn;
  const feed = useContentFeed(nativeSignedIn, { following: feedMode === 'following' });
  const [marketplaceProducts, setMarketplaceProducts] = useState<readonly MarketplaceProduct[]>([]);
  const [marketplaceStatus, setMarketplaceStatus] = useState<'gated' | 'loading' | 'ready' | 'error'>('gated');
  const [marketplaceRetry, setMarketplaceRetry] = useState(0);

  useEffect(() => {
    let active = true;
    if (!nativeSignedIn) {
      setMarketplaceProducts([]);
      setMarketplaceStatus('gated');
      return () => { active = false; };
    }
    setMarketplaceStatus('loading');
    void (async () => {
      try {
        const token = await identityTokenStore.read();
        if (token === null) throw new Error('Sign in again to browse Marketplace.');
        const page = await listMarketplaceProducts(token, { limit: 4 });
        if (active) {
          setMarketplaceProducts(page.items);
          setMarketplaceStatus('ready');
        }
      } catch {
        if (active) setMarketplaceStatus('error');
      }
    })();
    return () => { active = false; };
  }, [nativeSignedIn, marketplaceRetry]);

  useEffect(() => {
    if (notificationTarget?.type !== 'post') return;
    setSelectedPostId(notificationTarget.id);
    onNotificationTargetConsumed?.();
  }, [notificationTarget, onNotificationTargetConsumed]);

  const changeFeedMode = (nextMode: FeedMode) => {
    if (controlledFeedMode === undefined) setLocalFeedMode(nextMode);
    onFeedModeChange?.(nextMode);
  };

  if (selectedPostId !== null) {
    return <PostDetailPanel postId={selectedPostId} onBack={() => setSelectedPostId(null)} />;
  }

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
        style={[homeScreenStyles.feedSelector, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="For You feed"
          accessibilityState={{ selected: feedMode === 'for-you' }}
          aria-pressed={feedMode === 'for-you'}
          onPress={() => changeFeedMode('for-you')}
          style={homeScreenStyles.feedOptionTouch}
        >
          <View style={[homeScreenStyles.feedOption, feedMode === 'for-you' && { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedOptionText, { color: colors.textPrimary }, feedMode === 'for-you' && homeScreenStyles.feedOptionTextSelected]}>For You</Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Following feed"
          accessibilityState={{ selected: feedMode === 'following' }}
          aria-pressed={feedMode === 'following'}
          onPress={() => changeFeedMode('following')}
          style={homeScreenStyles.feedOptionTouch}
        >
          <View style={[homeScreenStyles.feedOption, feedMode === 'following' && { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedOptionText, { color: colors.textPrimary }, feedMode === 'following' && homeScreenStyles.feedOptionTextSelected]}>Following</Text>
          </View>
        </Pressable>
      </View>

      <View style={homeScreenStyles.section}>
        <SectionHeading title="Stories" />
        {nativeSignedIn ? (
          <StoriesStrip
            onOpenCreate={onOpenCreate}
            openStoryId={notificationTarget?.type === 'story' ? notificationTarget.id : null}
            onOpenHandled={onNotificationTargetConsumed}
          />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={homeScreenStyles.storyRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Create your story" onPress={onOpenCreate} style={homeScreenStyles.storyItem}>
              <View style={[homeScreenStyles.storyRing, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
                <Text style={[homeScreenStyles.storyPlus, { color: colors.textPrimary }]}>+</Text>
              </View>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.storyLabel, { color: colors.textPrimary }]}>My Story</Text>
            </Pressable>
            <View style={[homeScreenStyles.storyEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.storyEmptyText, { color: colors.textSecondary }]}>
                {signedIn ? 'Stories are available in the FYNX mobile app.' : 'Sign in to view Stories.'}
              </Text>
            </View>
          </ScrollView>
        )}
      </View>

      <View style={homeScreenStyles.section}>
        <SectionHeading title="Marketplace" actionLabel="Browse all" onAction={onOpenMarketplace} />
        {marketplaceStatus === 'loading' ? (
          <View style={[homeScreenStyles.marketplaceEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>Loading published listings from verified shops…</Text>
          </View>
        ) : marketplaceStatus === 'error' ? (
          <View style={[homeScreenStyles.marketplaceEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>Marketplace listings could not load.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Retry Home Marketplace listings" onPress={() => setMarketplaceRetry((value) => value + 1)} style={homeScreenStyles.discoverAction}>
              <Text style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Try again</Text>
            </Pressable>
          </View>
        ) : marketplaceStatus === 'gated' ? (
          <View style={[homeScreenStyles.marketplaceEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>Sign in to browse published products from verified FYNX shops.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Browse Marketplace" onPress={onOpenMarketplace} style={homeScreenStyles.discoverAction}>
              <Text style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Browse Marketplace</Text>
            </Pressable>
          </View>
        ) : marketplaceProducts.length === 0 ? (
          <View style={[homeScreenStyles.marketplaceEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>No published products from verified shops yet.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Browse Marketplace" onPress={onOpenMarketplace} style={homeScreenStyles.discoverAction}>
              <Text style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Browse Marketplace</Text>
            </Pressable>
          </View>
        ) : (
          <View style={homeScreenStyles.marketplaceList}>
            {marketplaceProducts.map((product) => (
              <Pressable
                key={product.id}
                accessibilityRole="button"
                accessibilityLabel={'Browse ' + product.title + ' in Marketplace'}
                onPress={onOpenMarketplace}
                style={({ pressed }) => [homeScreenStyles.marketplaceCard, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 }]}
              >
                <View style={homeScreenStyles.marketplaceProductTop}>
                  <Text numberOfLines={2} style={[homeScreenStyles.marketplaceProductTitle, { color: colors.textPrimary }]}>{product.title}</Text>
                  <Text style={[homeScreenStyles.marketplacePrice, { color: colors.textPrimary }]}>
                    {'₦' + (Number(product.priceMinor) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Text>
                </View>
                <Text style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>{product.category.name} · {product.seller.shopName}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <AssistantEntry description="Your assistant for discovery is being prepared." onPress={() => setAssistantVisible(true)} />

      <View style={homeScreenStyles.section}>
        <SectionHeading
          title="Social feed"
          actionLabel={nativeSignedIn ? 'Refresh' : undefined}
          onAction={nativeSignedIn ? () => void feed.refresh() : undefined}
        />
        {feed.state.phase === 'loading' ? (
          <View style={[homeScreenStyles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyTitle, { color: colors.textPrimary }]}>
              Loading your feed…
            </Text>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
              FYNX is checking for updates from people and creators.
            </Text>
          </View>
        ) : feed.state.phase === 'error' ? (
          <View style={[homeScreenStyles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyTitle, { color: colors.textPrimary }]}>
              Feed unavailable
            </Text>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
              {feed.state.message}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Retry feed" onPress={() => void feed.refresh()} style={homeScreenStyles.discoverAction}>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Try again</Text>
            </Pressable>
          </View>
        ) : feed.state.phase === 'unsupported' ? (
          <View style={[homeScreenStyles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyTitle, { color: colors.textPrimary }]}>
              {identity.state.phase === 'signed-out' ? 'Sign in to see your feed' : identity.state.phase === 'restoring' ? 'Checking your sign-in…' : 'Feed available in the FYNX mobile app'}
            </Text>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
              {identity.state.phase === 'signed-out'
                ? 'Your For You and Following posts will appear here after you sign in.'
                : identity.state.phase === 'restoring'
                  ? 'Your saved session is being checked before loading your feed.'
                  : 'Open FYNX on your phone to load your personal social feed.'}
            </Text>
          </View>
        ) : feed.state.items.length > 0 ? (
          feed.state.items.map((post) => (
            <Pressable accessibilityRole="button" accessibilityLabel="Open post" key={post.id} onPress={() => { if (nativeSignedIn) setSelectedPostId(post.id); }} style={[homeScreenStyles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}> 
              <View style={homeScreenStyles.postMeta}>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.postEyebrow, { color: colors.textPrimary }]}>
                  {post.author?.displayName ?? 'FYNX member'}{post.author?.username ? ` · @${post.author.username}` : ''}
                </Text>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.postEyebrow, { color: colors.textSecondary }]}>{post.groupId !== null ? 'COMMUNITY POST' : 'POST'}</Text>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.postEyebrow, { color: colors.textSecondary }]}>{post.visibility === 'public' ? 'Public' : post.visibility}</Text>
              </View>
              <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyTitle, { color: colors.textPrimary }]}>
                {post.body}
              </Text>
              {post.hashtags.length > 0 ? (
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.hashtags, { color: colors.accent }]}>
                  {post.hashtags.map((tag) => tag.startsWith('#') ? tag : `#${tag}`).join('  ')}
                </Text>
              ) : null}
              {post.mediaIds.length > 0 ? (
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
                  {post.mediaIds.length} attached media item{post.mediaIds.length === 1 ? '' : 's'} · preview awaits approved private media delivery
                </Text>
              ) : null}
              <View style={homeScreenStyles.postMeta}>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
                  {post.reactionCount} reactions · {post.commentCount} comments · {post.shareCount} shares
                </Text>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.postActionText, { color: colors.accent }]}>Open post</Text>
              </View>
            </Pressable>
          ))
        ) : (
          <View style={[homeScreenStyles.feedCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyTitle, { color: colors.textPrimary }]}>
              {emptyFeedTitle}
            </Text>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.feedEmptyDescription, { color: colors.textSecondary }]}>
              {emptyFeedDescription}
            </Text>
            {feedMode === 'following' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Discover people to follow" onPress={onOpenDiscover} style={homeScreenStyles.discoverAction}>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Discover people to follow</Text>
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel="Create a post" onPress={onOpenCreate} style={homeScreenStyles.discoverAction}>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>Create a post</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      {feed.state.phase === 'ready' && feed.state.nextCursor !== null ? (
        <View style={homeScreenStyles.section}>
          {feed.state.loadMoreError !== null ? (
            <Text accessibilityRole="alert" style={[homeScreenStyles.feedEmptyDescription, { color: colors.danger }]}>
              {feed.state.loadMoreError}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Load more posts"
            accessibilityState={{ disabled: feed.state.loadingMore }}
            disabled={feed.state.loadingMore}
            onPress={() => void feed.loadMore()}
            style={[homeScreenStyles.discoverAction, { opacity: feed.state.loadingMore ? 0.6 : 1 }]}
          >
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[homeScreenStyles.discoverActionText, { color: colors.accent }]}>
              {feed.state.loadingMore ? 'Loading…' : feed.state.loadMoreError ? 'Try again' : 'Load more'}
            </Text>
          </Pressable>
        </View>
      ) : null}
      <AssistantOverlay visible={assistantVisible} onClose={() => setAssistantVisible(false)} />
    </DiscoveryFrame>
  );
}

export const homeScreenStyles = StyleSheet.create({
  section: { gap: space.sm },
  shortcutRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
  feedSelector: { minHeight: 44, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: space.xxs, flexDirection: 'row', gap: space.xxs },
  feedOptionTouch: { flex: 1, minHeight: touch.minimum, justifyContent: 'center', alignItems: 'center', padding: space.xxs },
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
  feedCard: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.sm },
  marketplaceList: { gap: space.sm },
  marketplaceEmpty: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.xs },
  marketplaceCard: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.md, gap: space.xs },
  marketplaceProductTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space.sm },
  marketplaceProductTitle: { flex: 1, fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '700' },
  marketplacePrice: { fontSize: typography.label.fontSize, fontWeight: '700' },
  postMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  postEyebrow: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600', letterSpacing: 0.5 },
  hashtags: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  postActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  feedEmptyTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  feedEmptyDescription: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  discoverAction: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  discoverActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
});

import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { CategoryChip, DiscoveryFrame, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
import { useTheme } from '../theme/ThemeProvider';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { CommunitiesPanel, PostDetailPanel } from '../components/ContentSocialSurfaces';
import { ProfileDiscoveryPanel } from '../components/ProfileDiscoveryPanel';
import { HashtagPanel, SavedPostsPanel } from '../components/ContentManagementSurfaces';
import { ScreenState } from '../components/ScreenState';
import { identityTokenStore } from '../security/identity-token-store';
import { listMarketplaceProducts, type MarketplaceProduct } from '../api/marketplace';
export interface DiscoverScreenProps {
  readonly onOpenMarketplace: () => void;
  readonly onOpenNotifications: () => void;
  readonly notificationTarget?: { readonly type: 'group'; readonly id: string } | null;
  readonly onNotificationTargetConsumed?: () => void;
}
function formatMarketplacePrice(priceMinor: string): string {
  const amount = Number(priceMinor) / 100;
  return Number.isFinite(amount)
    ? '₦' + amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : 'Price unavailable';
}
function EmptyMediaCard({ label, ratio, kind }: { readonly label: string; readonly ratio: number; readonly kind: 'reel' | 'shop' | 'product' }) {
  const { colors } = useTheme();
  return <View accessibilityLabel={label} style={[styles.emptyCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
    <View style={[styles.mediaWell, kind === 'product' ? styles.productMediaWell : null, { aspectRatio: ratio, backgroundColor: colors.surfaceMuted }]}>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.emptyLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
    {kind !== 'reel' ? <View style={[styles.cardFooter, kind === 'product' ? styles.productFooter : null]}>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.footerText, { color: colors.textSecondary }]} numberOfLines={2}>
        {kind === 'shop' ? 'Verified shop details appear here when available.' : 'Product details and pricing appear when verified listings exist.'}
      </Text>
    </View> : null}
  </View>;
}
/** Discover follows VIS-02 measured geometry while keeping every unavailable record visibly empty. */
export function DiscoverScreen({ onOpenMarketplace, onOpenNotifications, notificationTarget = null, onNotificationTargetConsumed }: DiscoverScreenProps) {
  const { width: viewportWidth } = useWindowDimensions();
  const { colors } = useTheme();
  const identity = useIdentitySession();
  const nativeSignedIn = Platform.OS !== 'web' && identity.state.phase === 'signed-in';
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [featuredProducts, setFeaturedProducts] = useState<readonly MarketplaceProduct[]>([]);
  const [marketplaceLoadState, setMarketplaceLoadState] = useState<'gated' | 'loading' | 'ready' | 'error'>('gated');
  const [marketplaceRetry, setMarketplaceRetry] = useState(0);

  useEffect(() => {
    let active = true;
    if (!nativeSignedIn) {
      setFeaturedProducts([]);
      setMarketplaceLoadState('gated');
      return () => { active = false; };
    }
    setMarketplaceLoadState('loading');
    void (async () => {
      try {
        const token = await identityTokenStore.read();
        if (token === null) throw new Error('Sign in again.');
        const page = await listMarketplaceProducts(token, { limit: 6, q: appliedSearch, category: categoryFilter });
        if (active) {
          setFeaturedProducts(page.items);
          setMarketplaceLoadState('ready');
        }
      } catch {
        if (active) setMarketplaceLoadState('error');
      }
    })();
    return () => { active = false; };
  }, [nativeSignedIn, marketplaceRetry, appliedSearch, categoryFilter]);
  if (selectedPostId !== null) {
    return <PostDetailPanel postId={selectedPostId} onBack={() => setSelectedPostId(null)} />;
  }
  const gutter = viewportWidth < 360 ? 16 : viewportWidth >= 600 ? 24 : 20;
  const contentWidth = Math.max(0, Math.min(viewportWidth - gutter * 2, 560));
  const reelWidth = Math.max(0, (contentWidth - space.md) / 2);
  const submitSearch = () => setAppliedSearch(searchText.trim());
  const clearMarketplaceFilters = () => {
    setSearchText('');
    setAppliedSearch('');
    setCategoryFilter('all');
  };
  const hasMarketplaceFilter = appliedSearch.length > 0 || categoryFilter !== 'all';
  return <DiscoveryFrame
    title="Discover"
    searchPlaceholder="Search products and shops"
    onOpenNotifications={onOpenNotifications}
    searchValue={searchText}
    onSearchChange={setSearchText}
    onSearchSubmit={submitSearch}
  >
    <View style={styles.section}><SectionHeading title="Marketplace" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <CategoryChip label="All" selected={categoryFilter === 'all'} onPress={() => setCategoryFilter('all')} />
        <CategoryChip label="Marketplace" onPress={onOpenMarketplace} />
        <CategoryChip label="Fashion" selected={categoryFilter === 'fashion'} onPress={() => setCategoryFilter('fashion')} />
        <CategoryChip label="Beauty" selected={categoryFilter === 'beauty'} onPress={() => setCategoryFilter('beauty')} />
        <CategoryChip label="Tech" selected={categoryFilter === 'tech'} onPress={() => setCategoryFilter('tech')} />
        <CategoryChip label="Home & Art" selected={categoryFilter === 'home-art'} onPress={() => setCategoryFilter('home-art')} />
        <CategoryChip label="Food & Dining" selected={categoryFilter === 'food-dining'} onPress={() => setCategoryFilter('food-dining')} />
      </ScrollView>
    </View>
    <View style={styles.section}><SectionHeading title="Trending Topics" />
      {nativeSignedIn ? <HashtagPanel onOpenPost={setSelectedPostId} /> : (
        <View style={[styles.topicEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.emptyLabel, { color: colors.textSecondary }]}>No public trending topics yet</Text>
        </View>
      )}
    </View>
    <View style={styles.section}><SectionHeading title="Trending Reels & Live" />
      <View style={styles.twoColumn}>
        <View style={{ width: reelWidth }}><EmptyMediaCard kind="reel" ratio={0.766} label="No public videos yet" /></View>
        <View style={{ width: reelWidth }}><EmptyMediaCard kind="reel" ratio={0.766} label="No live sessions yet" /></View>
      </View>
    </View>
    <View style={styles.section}><SectionHeading title="Verified Businesses & Shops" />
      {marketplaceLoadState === 'loading' ? (
        <ScreenState kind="loading" title="Loading verified shops" description="Checking shops with published Marketplace listings." />
      ) : marketplaceLoadState === 'error' ? (
        <ScreenState kind="error" title="Shops could not load" description="FYNX could not retrieve the verified Marketplace catalogue." onRetry={() => setMarketplaceRetry((value) => value + 1)} />
      ) : marketplaceLoadState === 'gated' ? (
        <EmptyCollectionState compact title="Sign in to browse verified shops" description="Verified shop cards are loaded from published listings in your signed-in FYNX app." />
      ) : Array.from(new Map(featuredProducts.map((product) => [product.seller.shopId, product.seller])).values()).length === 0 ? (
        <EmptyCollectionState compact
          title={hasMarketplaceFilter ? 'No matching verified shops' : 'No verified shops with listings yet'}
          description="Verified shops appear here when they have published products available in the real catalogue." />
      ) : (
        <View style={styles.listingStack}>
          {Array.from(new Map(featuredProducts.map((product) => [product.seller.shopId, product.seller])).values()).map((seller) => (
            <Pressable key={seller.shopId} accessibilityRole="button" accessibilityLabel={'Browse ' + seller.shopName} onPress={onOpenMarketplace}
              style={({ pressed }) => [styles.shopPreview, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 }]}>
              <Text style={[styles.previewTitle, { color: colors.textPrimary }]}>{seller.shopName}</Text>
              <Text style={[styles.previewMeta, { color: colors.textSecondary }]}>{seller.location || 'Location not provided'} · Verified shop</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
    <View style={styles.section}>
      <SectionHeading
        title={hasMarketplaceFilter ? 'Marketplace Search Results' : 'Latest Marketplace Listings'}
        actionLabel={hasMarketplaceFilter ? 'Clear filters' : undefined}
        onAction={hasMarketplaceFilter ? clearMarketplaceFilters : undefined}
      />
      {marketplaceLoadState === 'loading' ? (
        <ScreenState kind="loading" title="Loading product listings" description="Loading published products from verified shops." />
      ) : marketplaceLoadState === 'error' ? (
        <ScreenState kind="error" title="Listings could not load" description="FYNX could not retrieve the verified Marketplace catalogue." onRetry={() => setMarketplaceRetry((value) => value + 1)} />
      ) : marketplaceLoadState === 'gated' ? (
        <EmptyCollectionState compact title="Sign in to browse product listings" description="Only published products from verified shops are shown here." />
      ) : featuredProducts.length === 0 ? (
        <EmptyCollectionState compact
          title={hasMarketplaceFilter ? 'No matching Marketplace listings' : 'No verified products yet'}
          description={hasMarketplaceFilter
            ? 'Try another product name, shop name or category.'
            : 'Published product details and prices will appear here when sellers have approved, live listings.'} />
      ) : (
        <View style={styles.listingStack}>
          {featuredProducts.map((product) => (
            <Pressable key={product.id} accessibilityRole="button"
              accessibilityLabel={product.title + ', ' + formatMarketplacePrice(product.priceMinor)}
              onPress={onOpenMarketplace}
              style={({ pressed }) => [styles.productPreview, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 }]}>
              <View style={styles.productPreviewTop}>
                <Text numberOfLines={2} style={[styles.previewTitle, styles.previewProductTitle, { color: colors.textPrimary }]}>{product.title}</Text>
                <Text style={[styles.previewPrice, { color: colors.textPrimary }]}>{formatMarketplacePrice(product.priceMinor)}</Text>
              </View>
              <Text style={[styles.previewMeta, { color: colors.textSecondary }]}>{product.category.name} · {product.seller.shopName}</Text>
              <Text style={[styles.previewMeta, { color: colors.textSecondary }]}>{product.seller.location || 'Location not provided'}</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="See all Marketplace listings" onPress={onOpenMarketplace} style={styles.viewAll}>
            <Text style={[styles.viewAllText, { color: colors.focus }]}>See all Marketplace listings</Text>
          </Pressable>
        </View>
      )}
    </View>
    {/* Secondary social destinations follow the complete owner-approved Discover hierarchy. */}
    {nativeSignedIn ? <ProfileDiscoveryPanel /> : null}
    {nativeSignedIn ? (
      <CommunitiesPanel
        openGroupId={notificationTarget?.type === 'group' ? notificationTarget.id : null}
        onOpenHandled={onNotificationTargetConsumed}
      />
    ) : null}
    {nativeSignedIn ? <SavedPostsPanel onOpenPost={setSelectedPostId} /> : null}
  </DiscoveryFrame>;
}
export const discoverCardGeometry = Object.freeze({ reelWidthRatio: 0.766, shopImageRatio: 1.9, shopCardWidthRatio: 0.455, productImageRatio: 1.88, productColumns: 2 });
const styles = StyleSheet.create({
  section: { gap: space.sm }, chipRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
  twoColumn: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  emptyCard: { width: '100%', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg },
  mediaWell: { width: '100%', alignItems: 'center', justifyContent: 'center', padding: space.sm },
  productMediaWell: { width: undefined, margin: space.sm },
  emptyLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, textAlign: 'center', fontWeight: '500' },
  cardFooter: { minHeight: 32, paddingHorizontal: space.sm, paddingVertical: space.xs, justifyContent: 'center' },
  productFooter: { minHeight: 48 }, footerText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  topicEmpty: { minHeight: 42, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: space.md },
  listingStack: { gap: space.sm },
  shopPreview: { minHeight: 58, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, padding: space.md, gap: space.xs, justifyContent: 'center' },
  productPreview: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, padding: space.md, gap: space.xs },
  productPreviewTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, justifyContent: 'space-between' },
  previewTitle: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight, fontWeight: '700' },
  previewProductTitle: { flex: 1 },
  previewPrice: { fontSize: typography.label.fontSize, fontWeight: '700' },
  previewMeta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  viewAll: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  viewAllText: { fontSize: typography.label.fontSize, fontWeight: '700' },
});

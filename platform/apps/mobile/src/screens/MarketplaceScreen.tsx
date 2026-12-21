import { useCallback, useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { EmptyCollectionState, CategoryChip, SectionHeading } from '../components/DiscoveryFrame';
import { ScreenState } from '../components/ScreenState';
import { Screen } from '../shell/Screen';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { identityTokenStore } from '../security/identity-token-store';
import { getMarketplaceProductMediaDownloadUrl, listMarketplaceCategories, listMarketplaceProducts, type MarketplaceCategory, type MarketplaceProduct } from '../api/marketplace';
import { useTheme } from '../theme/ThemeProvider';

export interface MarketplaceScreenProps {
  readonly onBack: () => void;
  readonly onOpenSellerCentre: () => void;
}

const INITIAL_CATEGORIES: MarketplaceCategory[] = [
  { id: 'fashion', name: 'Fashion', productCount: 0 },
  { id: 'beauty', name: 'Beauty', productCount: 0 },
  { id: 'tech', name: 'Tech', productCount: 0 },
  { id: 'home-art', name: 'Home & Art', productCount: 0 },
  { id: 'food-dining', name: 'Food & Dining', productCount: 0 },
];

function formatPrice(priceMinor: string, currency: string): string {
  const amount = Number(priceMinor) / 100;
  if (!Number.isFinite(amount)) return 'Price unavailable';
  return currency === 'NGN'
    ? '₦' + amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : currency + ' ' + amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Catalogue results come only from the authenticated Marketplace API; no sample listings are rendered. */
export function MarketplaceScreen({ onBack, onOpenSellerCentre }: MarketplaceScreenProps) {
  const { colors } = useTheme();
  const identity = useIdentitySession();
  const signedIn = identity.state.phase === 'signed-in';
  const [category, setCategory] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [categories, setCategories] = useState<readonly MarketplaceCategory[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<readonly MarketplaceProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<MarketplaceProduct | null>(null);
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaUnavailable, setMediaUnavailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const load = useCallback(async () => {
    if (!signedIn || Platform.OS === 'web') return;
    setLoading(true);
    setError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Your saved sign-in is unavailable. Please sign in again.');
      const [categoryPage, productPage] = await Promise.all([
        listMarketplaceCategories(token),
        listMarketplaceProducts(token, { q: appliedSearch, category, limit: 24 }),
      ]);
      setCategories(categoryPage.items);
      setProducts(productPage.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'FYNX could not load Marketplace. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [signedIn, appliedSearch, category, refreshVersion]);

  useEffect(() => { void load(); }, [load]);

  const selectedProductId = selectedProduct?.id ?? null;
  const selectedProductMediaId = selectedProduct?.mediaAssetIds[0] ?? null;

  useEffect(() => {
    let active = true;
    setSelectedMediaUrl(null);
    setMediaUnavailable(false);
    if (!signedIn || Platform.OS === 'web' || selectedProductId === null || selectedProductMediaId === null) {
      setMediaLoading(false);
      return () => { active = false; };
    }
    setMediaLoading(true);
    void (async () => {
      try {
        const token = await identityTokenStore.read();
        if (token === null) throw new Error('Sign in again to view product photos.');
        const grant = await getMarketplaceProductMediaDownloadUrl(token, selectedProductId, selectedProductMediaId);
        if (active) setSelectedMediaUrl(grant.url);
      } catch {
        if (active) setMediaUnavailable(true);
      } finally {
        if (active) setMediaLoading(false);
      }
    })();
    return () => { active = false; };
  }, [signedIn, selectedProductId, selectedProductMediaId]);

  const submitSearch = useCallback(() => {
    setSelectedProduct(null);
    setAppliedSearch(searchText.trim());
  }, [searchText]);

  const selectedCategoryName = categories.find((item) => item.id === category)?.name ?? 'All';

  return (
    <Screen title="Marketplace" subtitle="Browse verified shops and listings" onBack={onBack} backLabel="Discover">
      <View style={[styles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
        <TextInput
          accessibilityLabel="Search Marketplace"
          accessibilityHint="Search verified product titles, descriptions and shop names."
          editable
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder="Search products, shops and categories"
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Search Marketplace" onPress={submitSearch} style={styles.searchAction}>
          <Text style={[styles.searchActionText, { color: colors.focus }]}>Search</Text>
        </Pressable>
      </View>

      <SectionHeading title="Categories" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        <CategoryChip label="All" selected={category === 'all'} onPress={() => { setCategory('all'); setSelectedProduct(null); }} />
        {categories.map((item) => (
          <CategoryChip key={item.id} label={item.name} selected={category === item.id} onPress={() => { setCategory(item.id); setSelectedProduct(null); }} />
        ))}
      </ScrollView>

      {Platform.OS === 'web' ? (
        <ScreenState kind="gated" title="Open the installed FYNX app" description="Marketplace data is available through secure sign-in in the installed mobile app." />
      ) : identity.state.phase === 'restoring' ? (
        <ScreenState kind="loading" title="Restoring your FYNX session" description="Checking your secure sign-in before loading Marketplace." />
      ) : !signedIn ? (
        <ScreenState kind="gated" title="Sign in to browse Marketplace" description="Your FYNX account is needed to load verified seller and listing information." />
      ) : loading && products.length === 0 ? (
        <ScreenState kind="loading" title="Loading Marketplace" description="Checking verified sellers and current listings." />
      ) : error !== null ? (
        <ScreenState kind="error" title="Marketplace could not load" description={error} onRetry={() => setRefreshVersion((value) => value + 1)} />
      ) : products.length === 0 ? (
        <EmptyCollectionState
          title={appliedSearch.trim().length > 0 ? 'No matching listings' : category === 'all' ? 'No verified listings yet' : 'No ' + selectedCategoryName.toLowerCase() + ' listings yet'}
          description="Only published listings from verified shops appear here. Search and category filters use the live Marketplace catalogue; no sample products or prices are displayed."
        />
      ) : (
        <View style={styles.results}>
          <SectionHeading title={products.length + (products.length === 1 ? ' listing' : ' listings')} />
          {products.map((product) => (
            <Pressable
              key={product.id}
              accessibilityRole="button"
              accessibilityLabel={product.title + ', ' + formatPrice(product.priceMinor, product.currency)}
              accessibilityState={{ selected: selectedProduct?.id === product.id }}
              onPress={() => setSelectedProduct(selectedProduct?.id === product.id ? null : product)}
              style={({ pressed }) => [styles.productCard, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.75 : 1 }]}
            >
              <View style={styles.productTop}>
                <Text numberOfLines={2} maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.productTitle, { color: colors.textPrimary }]}>{product.title}</Text>
                <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(product.priceMinor, product.currency)}</Text>
              </View>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.meta, { color: colors.textSecondary }]}>{product.category.name} · {product.condition === 'new' ? 'New' : product.condition === 'used' ? 'Used' : 'Refurbished'}</Text>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.meta, { color: colors.textSecondary }]}>{product.seller.shopName} · {product.seller.location || 'Location not provided'}</Text>
              <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.stock, { color: product.stockQuantity > 0 ? colors.textSecondary : colors.warning }]}>{product.stockQuantity > 0 ? String(product.stockQuantity) + ' seller-reported in stock' : 'Currently out of stock'}</Text>
            </Pressable>
          ))}
          {selectedProduct !== null ? (
            <View style={[styles.detail, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
              <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.detailTitle, { color: colors.textPrimary }]}>{selectedProduct.title}</Text>
              {selectedMediaUrl !== null ? (
                <Image
                  accessibilityLabel={selectedProduct.title + ' product photo'}
                  source={{ uri: selectedMediaUrl }}
                  resizeMode="cover"
                  style={styles.productImage}
                />
              ) : selectedProductMediaId !== null ? (
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {mediaLoading ? 'Loading approved product photo…' : mediaUnavailable ? 'Product photo is temporarily unavailable.' : 'Product photo unavailable.'}
                </Text>
              ) : (
                <Text style={[styles.meta, { color: colors.textSecondary }]}>No product photos are attached to this listing.</Text>
              )}
              <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(selectedProduct.priceMinor, selectedProduct.currency)}</Text>
              <Text style={[styles.detailBody, { color: colors.textSecondary }]}>{selectedProduct.description || 'The seller has not provided a description.'}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Shop: {selectedProduct.seller.shopName}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Seller verification: verified</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Availability is seller-reported and is not a reservation.</Text>
              <Text style={[styles.gated, { color: colors.warning }]}>Ordering and payment are not open yet. No checkout or payment action is available.</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close product details" onPress={() => setSelectedProduct(null)}>
                <Text style={[styles.close, { color: colors.focus }]}>Close details</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}

      {loading && products.length > 0 ? <Text style={[styles.refreshing, { color: colors.textSecondary }]}>Updating listings…</Text> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Open Seller Centre" onPress={onOpenSellerCentre} style={[styles.sellerCentre, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
        <Text style={[styles.sellerTitle, { color: colors.textPrimary }]}>Seller Centre</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>Business onboarding, shop setup and listing management</Text>
        <Text style={[styles.close, { color: colors.focus }]}>Open Seller Centre</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15, paddingVertical: space.xs },
  searchAction: { minHeight: 44, justifyContent: 'center', paddingLeft: space.sm },
  searchActionText: { fontSize: typography.label.fontSize, fontWeight: '600' },
  categories: { alignItems: 'center', gap: space.sm, paddingRight: space.sm },
  results: { gap: space.sm },
  productCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.xs },
  productTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space.md },
  productTitle: { flex: 1, fontSize: typography.body.fontSize, fontWeight: '600', lineHeight: typography.body.lineHeight },
  price: { fontSize: typography.label.fontSize, fontWeight: '700' },
  meta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  stock: { fontSize: typography.caption.fontSize, fontWeight: '500' },
  detail: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  productImage: { width: '100%', height: 190, borderRadius: radius.md, backgroundColor: '#F1F1EE' },
  detailTitle: { fontSize: typography.headline.fontSize, fontWeight: '700', lineHeight: typography.headline.lineHeight },
  detailBody: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  gated: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  close: { fontSize: typography.label.fontSize, fontWeight: '600', marginTop: space.xs },
  sellerCentre: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.xs, marginTop: space.md },
  sellerTitle: { fontSize: typography.body.fontSize, fontWeight: '700' },
  refreshing: { fontSize: typography.caption.fontSize },
});

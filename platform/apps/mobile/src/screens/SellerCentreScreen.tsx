import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { CategoryChip, SectionHeading } from '../components/DiscoveryFrame';
import { ScreenState } from '../components/ScreenState';
import {
  createSellerProductDraft,
  createSellerShop,
  listSellerProducts,
  getSellerShop,
  publishSellerProduct,
  unlistSellerProduct,
  type MarketplaceCategory,
  type MarketplaceSellerProduct,
  type MarketplaceSellerShop,
} from '../api/marketplace';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { identityTokenStore } from '../security/identity-token-store';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface SellerCentreScreenProps {
  readonly onBack: () => void;
  readonly onOpenMarketplace: () => void;
}

const CATEGORIES: readonly MarketplaceCategory[] = [
  { id: 'fashion', name: 'Fashion', productCount: 0 },
  { id: 'beauty', name: 'Beauty', productCount: 0 },
  { id: 'tech', name: 'Tech', productCount: 0 },
  { id: 'home-art', name: 'Home & Art', productCount: 0 },
  { id: 'food-dining', name: 'Food & Dining', productCount: 0 },
];

function formatPrice(priceMinor: string): string {
  const amount = Number(priceMinor) / 100;
  return Number.isFinite(amount)
    ? '₦' + amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : 'Price unavailable';
}
function shopStatus(state: MarketplaceSellerShop['verificationState']): string {
  if (state === 'verified') return 'Verified shop';
  if (state === 'rejected') return 'Application not approved';
  return 'Application pending review';
}
function productStatus(status: MarketplaceSellerProduct['status']): string {
  if (status === 'published') return 'Published';
  if (status === 'unlisted') return 'Unlisted';
  if (status === 'removed') return 'Removed';
  return 'Draft';
}

export function SellerCentreScreen({ onBack, onOpenMarketplace }: SellerCentreScreenProps) {
  const { colors } = useTheme();
  const identity = useIdentitySession();
  const signedIn = identity.state.phase === 'signed-in';
  const [shop, setShop] = useState<MarketplaceSellerShop | null>(null);
  const [products, setProducts] = useState<readonly MarketplaceSellerProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingShop, setSavingShop] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState('fashion');
  const [shopDescription, setShopDescription] = useState('');
  const [shopLocation, setShopLocation] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productCategory, setProductCategory] = useState('fashion');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('1');

  const load = useCallback(async () => {
    if (!signedIn || Platform.OS === 'web') return;
    setLoading(true);
    setError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Your secure sign-in is unavailable. Please sign in again.');
      const [shopResult, productResult] = await Promise.all([
        getSellerShop(token),
        listSellerProducts(token),
      ]);
      setShop(shopResult.shop);
      setProducts(productResult.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Seller Centre could not load. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [signedIn, refreshVersion]);

  useEffect(() => { void load(); }, [load]);

  const tokenOrThrow = useCallback(async () => {
    const token = await identityTokenStore.read();
    if (token === null) throw new Error('Your secure sign-in is unavailable. Please sign in again.');
    return token;
  }, []);

  const submitShop = useCallback(async () => {
    setSavingShop(true);
    setError(null);
    setNotice(null);
    try {
      const token = await tokenOrThrow();
      const result = await createSellerShop(token, {
        shopName,
        category: shopCategory,
        description: shopDescription,
        location: shopLocation,
      });
      setShop(result.shop);
      setNotice('Your shop application has been saved. It is pending verification.');
      setRefreshVersion((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Your shop application could not be saved.');
    } finally {
      setSavingShop(false);
    }
  }, [shopName, shopCategory, shopDescription, shopLocation, tokenOrThrow]);

  const submitProduct = useCallback(async () => {
    const amount = Number(productPrice.replace(/,/g, '').trim());
    const stock = Number(productStock.trim());
    const priceMinor = Math.round(amount * 100);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(priceMinor) || priceMinor <= 0) {
      setError('Enter a valid product price in naira.');
      return;
    }
    if (!Number.isSafeInteger(stock) || stock < 0 || stock > 1_000_000) {
      setError('Enter a whole-number stock quantity from 0 to 1,000,000.');
      return;
    }
    setSavingProduct(true);
    setError(null);
    setNotice(null);
    try {
      const token = await tokenOrThrow();
      const result = await createSellerProductDraft(token, {
        title: productTitle,
        description: productDescription,
        category: productCategory,
        priceMinor: String(priceMinor),
        stockQuantity: stock,
        condition: 'new',
        mediaAssetIds: [],
      });
      setProducts((current) => [result.product, ...current]);
      setProductTitle('');
      setProductDescription('');
      setProductPrice('');
      setProductStock('1');
      setNotice('Your product draft has been saved. It is not publicly listed.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The product draft could not be saved.');
    } finally {
      setSavingProduct(false);
    }
  }, [productTitle, productDescription, productCategory, productPrice, productStock, tokenOrThrow]);

  const changeProductStatus = useCallback(async (product: MarketplaceSellerProduct) => {
    setBusyProductId(product.id);
    setError(null);
    setNotice(null);
    try {
      const token = await tokenOrThrow();
      const result = product.status === 'published'
        ? await unlistSellerProduct(token, product.id)
        : await publishSellerProduct(token, product.id);
      setProducts((current) => current.map((item) => item.id === result.product.id ? result.product : item));
      setNotice(product.status === 'published' ? 'The listing has been removed from public Marketplace.' : 'The listing has been published.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The listing could not be updated.');
    } finally {
      setBusyProductId(null);
    }
  }, [tokenOrThrow]);

  return (
    <Screen title="Seller Centre" subtitle="Manage your shop inside Marketplace" onBack={onBack} backLabel="Marketplace">
      {Platform.OS === 'web' ? (
        <ScreenState kind="gated" title="Open the installed FYNX app" description="Seller Centre uses secure sign-in and is available inside the installed FYNX mobile app." />
      ) : identity.state.phase === 'restoring' ? (
        <ScreenState kind="loading" title="Restoring your FYNX session" description="Checking your secure sign-in before loading your shop." />
      ) : !signedIn ? (
        <ScreenState kind="gated" title="Sign in to Seller Centre" description="Your FYNX account is required to apply for a seller shop and manage your own product drafts." />
      ) : loading && shop === null && products.length === 0 ? (
        <ScreenState kind="loading" title="Loading Seller Centre" description="Checking your seller shop and saved product drafts." />
      ) : error !== null && shop === null ? (
        <ScreenState kind="error" title="Seller Centre could not load" description={error} onRetry={() => setRefreshVersion((value) => value + 1)} />
      ) : (
        <View style={styles.content}>
          {error !== null ? <View style={[styles.message, { borderColor: colors.danger }]}><Text style={[styles.messageText, { color: colors.danger }]}>{error}</Text></View> : null}
          {notice !== null ? <View style={[styles.message, { borderColor: colors.hairline }]}><Text style={[styles.messageText, { color: colors.textPrimary }]}>{notice}</Text></View> : null}

          {shop === null ? (
            <>
              <ScreenState kind="empty" title="Set up your seller shop" description="Submit your shop details to start seller verification. Your shop will not appear publicly until an approval decision is recorded." />
              <SectionHeading title="Shop application" />
              <TextInput
                accessibilityLabel="Shop name"
                value={shopName}
                onChangeText={setShopName}
                placeholder="Shop name"
                placeholderTextColor={colors.textSecondary}
                maxLength={80}
                style={[styles.input, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]}
              />
              <SectionHeading title="Shop category" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {CATEGORIES.map((item) => <CategoryChip key={item.id} label={item.name} selected={shopCategory === item.id} onPress={() => setShopCategory(item.id)} />)}
              </ScrollView>
              <TextInput
                accessibilityLabel="Shop description"
                value={shopDescription}
                onChangeText={setShopDescription}
                placeholder="Describe your shop (optional)"
                placeholderTextColor={colors.textSecondary}
                multiline
                maxLength={800}
                style={[styles.input, styles.multiline, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]}
              />
              <TextInput
                accessibilityLabel="Shop location"
                value={shopLocation}
                onChangeText={setShopLocation}
                placeholder="City or service area (optional)"
                placeholderTextColor={colors.textSecondary}
                maxLength={80}
                style={[styles.input, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Submit shop application"
                disabled={savingShop || shopName.trim().length < 2}
                onPress={() => { void submitShop(); }}
                style={[styles.primaryButton, { backgroundColor: colors.textPrimary, opacity: savingShop || shopName.trim().length < 2 ? 0.45 : 1 }]}
              >
                <Text style={[styles.primaryButtonText, { color: colors.surface }]}>{savingShop ? 'Saving application…' : 'Submit shop application'}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={[styles.shopCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
                <Text style={[styles.shopName, { color: colors.textPrimary }]}>{shop.shopName}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>{shop.category.name}{shop.location ? ' · ' + shop.location : ''}</Text>
                <Text style={[styles.status, { color: shop.verificationState === 'verified' ? colors.success : colors.warning }]}>{shopStatus(shop.verificationState)}</Text>
                {shop.description ? <Text style={[styles.meta, { color: colors.textSecondary }]}>{shop.description}</Text> : null}
                {shop.verificationState === 'pending' ? <Text style={[styles.meta, { color: colors.textSecondary }]}>You can save drafts while verification is pending. Public listings are disabled until approval.</Text> : null}
                {shop.verificationState === 'rejected' ? <Text style={[styles.meta, { color: colors.warning }]}>Your shop is not approved. Contact FYNX support for the review outcome before attempting to publish.</Text> : null}
              </View>

              <SectionHeading title="Add a product draft" />
              <TextInput accessibilityLabel="Product title" value={productTitle} onChangeText={setProductTitle} placeholder="Product name" placeholderTextColor={colors.textSecondary} maxLength={120} style={[styles.input, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]} />
              <SectionHeading title="Product category" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {CATEGORIES.map((item) => <CategoryChip key={item.id} label={item.name} selected={productCategory === item.id} onPress={() => setProductCategory(item.id)} />)}
              </ScrollView>
              <TextInput accessibilityLabel="Product description" value={productDescription} onChangeText={setProductDescription} placeholder="Product description (optional)" placeholderTextColor={colors.textSecondary} multiline maxLength={3000} style={[styles.input, styles.multiline, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]} />
              <TextInput accessibilityLabel="Product price in naira" value={productPrice} onChangeText={setProductPrice} placeholder="Price in ₦" placeholderTextColor={colors.textSecondary} keyboardType="decimal-pad" style={[styles.input, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]} />
              <TextInput accessibilityLabel="Product stock quantity" value={productStock} onChangeText={setProductStock} placeholder="Stock quantity" placeholderTextColor={colors.textSecondary} keyboardType="number-pad" style={[styles.input, { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary }]} />
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Drafts are saved privately to your shop. Product publishing requires a verified shop and approved product media.</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save product draft"
                disabled={savingProduct || productTitle.trim().length < 2 || shop.verificationState === 'rejected'}
                onPress={() => { void submitProduct(); }}
                style={[styles.primaryButton, { backgroundColor: colors.textPrimary, opacity: savingProduct || productTitle.trim().length < 2 || shop.verificationState === 'rejected' ? 0.45 : 1 }]}
              >
                <Text style={[styles.primaryButtonText, { color: colors.surface }]}>{savingProduct ? 'Saving draft…' : 'Save product draft'}</Text>
              </Pressable>
              <SectionHeading title={'Your products (' + products.length + ')'} />
              {products.length === 0 ? (
                <ScreenState kind="empty" title="No product drafts yet" description="Products you create will appear here with their real saved status. No sample listings are shown." />
              ) : products.map((product) => {
                const canPublish = shop.verificationState === 'verified' && product.mediaAssetIds.length > 0 &&
                  (product.status === 'draft' || product.status === 'unlisted');
                const actionAvailable = product.status === 'published' || canPublish;
                return (
                  <View key={product.id} style={[styles.productCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
                    <View style={styles.productHeader}>
                      <Text style={[styles.productTitle, { color: colors.textPrimary }]}>{product.title}</Text>
                      <Text style={[styles.status, { color: product.status === 'published' ? colors.success : colors.textSecondary }]}>{productStatus(product.status)}</Text>
                    </View>
                    <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(product.priceMinor)}</Text>
                    <Text style={[styles.meta, { color: colors.textSecondary }]}>{product.category.name} · {product.stockQuantity} stock</Text>
                    {product.status === 'published' ? (
                      <Pressable accessibilityRole="button" accessibilityLabel={'Unlist ' + product.title} disabled={busyProductId === product.id} onPress={() => { void changeProductStatus(product); }} style={styles.secondaryButton}>
                        <Text style={[styles.secondaryButtonText, { color: colors.focus }]}>{busyProductId === product.id ? 'Updating…' : 'Unlist product'}</Text>
                      </Pressable>
                    ) : canPublish ? (
                      <Pressable accessibilityRole="button" accessibilityLabel={'Publish ' + product.title} disabled={!actionAvailable || busyProductId === product.id} onPress={() => { void changeProductStatus(product); }} style={styles.secondaryButton}>
                        <Text style={[styles.secondaryButtonText, { color: colors.focus }]}>{busyProductId === product.id ? 'Publishing…' : 'Publish product'}</Text>
                      </Pressable>
                    ) : product.status === 'draft' || product.status === 'unlisted' ? (
                      <Text style={[styles.meta, { color: colors.warning }]}>
                        {shop.verificationState !== 'verified' ? 'Publishing awaits shop verification.' : 'Publishing awaits approved product photos or video. Media scanning is currently required.'}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </>
          )}

          <SectionHeading title="Payments and orders" />
          <View style={[styles.gateCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[styles.productTitle, { color: colors.textPrimary }]}>Checkout and seller payouts are not enabled</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>No orders, sales totals, escrow or payout actions are displayed until the approved payment and commerce services are ready.</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={onOpenMarketplace} style={styles.backLink}>
            <Text style={[styles.secondaryButtonText, { color: colors.focus }]}>Back to Marketplace</Text>
          </Pressable>
          {loading && shop !== null ? <Text style={[styles.meta, { color: colors.textSecondary }]}>Refreshing seller records…</Text> : null}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.md, paddingBottom: space.xl },
  message: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, padding: space.sm },
  messageText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  input: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  chips: { gap: space.sm, paddingRight: space.sm, alignItems: 'center' },
  primaryButton: { minHeight: 48, borderRadius: radius.pill, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center' },
  primaryButtonText: { fontSize: typography.label.fontSize, fontWeight: '700' },
  secondaryButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingVertical: space.xs },
  secondaryButtonText: { fontSize: typography.label.fontSize, fontWeight: '700' },
  shopCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.xs },
  shopName: { fontSize: typography.headline.fontSize, fontWeight: '700' },
  status: { fontSize: typography.caption.fontSize, fontWeight: '700' },
  meta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  productCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.xs },
  productHeader: { gap: space.xs },
  productTitle: { fontSize: typography.body.fontSize, fontWeight: '700' },
  price: { fontSize: typography.label.fontSize, fontWeight: '700' },
  gateCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.xs },
  backLink: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});

import { Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { CategoryChip, DiscoveryFrame, SectionHeading } from '../components/DiscoveryFrame';
import { useTheme } from '../theme/ThemeProvider';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { CommunitiesPanel } from '../components/ContentSocialSurfaces';
import { ProfileDiscoveryPanel } from '../components/ProfileDiscoveryPanel';
import { HashtagPanel, SavedPostsPanel } from '../components/ContentManagementSurfaces';
export interface DiscoverScreenProps { readonly onOpenMarketplace: () => void; readonly onOpenNotifications: () => void; }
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
export function DiscoverScreen({ onOpenMarketplace, onOpenNotifications }: DiscoverScreenProps) {
  const { width: viewportWidth } = useWindowDimensions();
  const { colors } = useTheme();
  const identity = useIdentitySession();
  const nativeSignedIn = Platform.OS !== 'web' && identity.state.phase === 'signed-in';
  const gutter = viewportWidth < 360 ? 16 : viewportWidth >= 600 ? 24 : 20;
  const contentWidth = Math.max(0, Math.min(viewportWidth - gutter * 2, 560));
  const reelWidth = Math.max(0, (contentWidth - space.md) / 2);
  const shopWidth = Math.min(162, Math.max(0, contentWidth * 0.455));
  const productWidth = Math.max(0, (contentWidth - space.md) / 2);
  return <DiscoveryFrame title="Discover" searchPlaceholder="Search Marketplace, creators, trends..." onOpenNotifications={onOpenNotifications}>
    <View style={styles.section}><SectionHeading title="Marketplace" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <CategoryChip label="All" /><CategoryChip label="Marketplace" selected onPress={onOpenMarketplace} />
        <CategoryChip label="Fashion" /><CategoryChip label="Beauty" /><CategoryChip label="Tech" /><CategoryChip label="Home & Art" />
      </ScrollView>
    </View>
    <View style={styles.section}><SectionHeading title="Trending Topics" />
      {nativeSignedIn ? <HashtagPanel /> : (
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
    <View style={styles.section}><SectionHeading title="Nearby Businesses & Shops" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalCards}>
        <View style={{ width: shopWidth }}><EmptyMediaCard kind="shop" ratio={1.9} label="No verified shops yet" /></View>
        <View style={{ width: shopWidth }}><EmptyMediaCard kind="shop" ratio={1.9} label="Shop listings will appear here" /></View>
      </ScrollView>
    </View>
    <View style={styles.section}><SectionHeading title="Curated Collections & Picks" />
      <View style={styles.twoColumn}>
        <View style={{ width: productWidth }}><EmptyMediaCard kind="product" ratio={1.88} label="No verified products yet" /></View>
        <View style={{ width: productWidth }}><EmptyMediaCard kind="product" ratio={1.88} label="Curated picks will appear here" /></View>
      </View>
    </View>
    {/* Secondary social destinations follow the complete owner-approved Discover hierarchy. */}
    {nativeSignedIn ? <ProfileDiscoveryPanel /> : null}
    {nativeSignedIn ? <CommunitiesPanel /> : null}
    {nativeSignedIn ? <SavedPostsPanel /> : null}
  </DiscoveryFrame>;
}
export const discoverCardGeometry = Object.freeze({ reelWidthRatio: 0.766, shopImageRatio: 1.9, shopCardWidthRatio: 0.455, productImageRatio: 1.88, productColumns: 2 });
const styles = StyleSheet.create({
  section: { gap: space.sm }, chipRow: { alignItems: 'center', gap: space.xs, paddingRight: space.sm },
  twoColumn: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }, horizontalCards: { gap: space.md, paddingRight: space.sm },
  emptyCard: { width: '100%', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg },
  mediaWell: { width: '100%', alignItems: 'center', justifyContent: 'center', padding: space.sm },
  productMediaWell: { width: undefined, margin: space.sm },
  emptyLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, textAlign: 'center', fontWeight: '500' },
  cardFooter: { minHeight: 32, paddingHorizontal: space.sm, paddingVertical: space.xs, justifyContent: 'center' },
  productFooter: { minHeight: 48 }, footerText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  topicEmpty: { minHeight: 42, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: space.md },
});

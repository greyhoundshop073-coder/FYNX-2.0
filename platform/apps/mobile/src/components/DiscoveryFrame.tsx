import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maxFontSizeMultiplier, radius, space, touch, typography } from '@fynx/design-tokens';
import { useViewport } from '../hooks/useViewport';
import { useTheme } from '../theme/ThemeProvider';

type HeaderGlyphName = 'bell' | 'bag' | 'search' | 'microphone' | 'filter';

function HeaderGlyph({ name, color }: { readonly name: HeaderGlyphName; readonly color: string }) {
  switch (name) {
    case 'bell':
      return (
        <View accessible={false} style={styles.bellGlyph}>
          <View style={[styles.bellBody, { borderColor: color }]} />
          <View style={[styles.bellBase, { backgroundColor: color }]} />
          <View style={[styles.bellDot, { backgroundColor: color }]} />
        </View>
      );
    case 'bag':
      return (
        <View accessible={false} style={styles.bagGlyph}>
          <View style={[styles.bagHandle, { borderColor: color }]} />
          <View style={[styles.bagBody, { borderColor: color }]} />
        </View>
      );
    case 'search':
      return (
        <View accessible={false} style={styles.searchGlyphShape}>
          <View style={[styles.searchLens, { borderColor: color }]} />
          <View style={[styles.searchHandle, { backgroundColor: color }]} />
        </View>
      );
    case 'microphone':
      return (
        <View accessible={false} style={styles.micGlyph}>
          <View style={[styles.micCapsule, { borderColor: color }]} />
          <View style={[styles.micStem, { backgroundColor: color }]} />
          <View style={[styles.micBase, { borderColor: color }]} />
        </View>
      );
    case 'filter':
      return (
        <View accessible={false} style={styles.filterGlyph}>
          <View style={[styles.filterLine, styles.filterLineLong, { backgroundColor: color }]} />
          <View style={[styles.filterLine, styles.filterLineMedium, { backgroundColor: color }]} />
          <View style={[styles.filterLine, styles.filterLineShort, { backgroundColor: color }]} />
        </View>
      );
  }
}

export interface DiscoveryFrameProps {
  readonly title: string;
  readonly searchPlaceholder: string;
  readonly onOpenNotifications: () => void;
  /** Home uses a compact header affordance; Discover retains its full search field. */
  readonly compactSearch?: boolean;
  readonly children: ReactNode;
}

/** Shared pearl/silver Home and Discover frame. Search and cart remain gated until their real services exist. */
export function DiscoveryFrame({ title, searchPlaceholder, onOpenNotifications, compactSearch = false, children }: DiscoveryFrameProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { gutter, contentWidth } = useViewport();

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={[styles.header, { borderBottomColor: colors.hairline, paddingTop: insets.top + space.xs }]}>
        <View style={styles.brandGroup}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.brand, { color: colors.textPrimary }]}>FYNX 2.0</Text>
          <View style={[styles.locationPill, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.locationText, { color: colors.textSecondary }]}>Location</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          {compactSearch ? (
            <View accessible accessibilityLabel="Search is not available yet"
              accessibilityHint="Universal search will be available when its route and service are ready."
              accessibilityState={{ disabled: true }}
              style={[styles.iconButton, styles.disabledAction, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
              <HeaderGlyph name="search" color={colors.textSecondary} />
            </View>
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={onOpenNotifications} hitSlop={8}
            style={({ pressed }) => [styles.iconButton, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 }]}>
            <HeaderGlyph name="bell" color={colors.textPrimary} />
          </Pressable>
          <View accessible accessibilityLabel="Cart is not available during the platform foundation phase"
            accessibilityHint="Marketplace cart and checkout will be enabled only after the commerce phase is approved."
            style={[styles.iconButton, styles.disabledAction, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
            <HeaderGlyph name="bag" color={colors.textSecondary} />
          </View>
        </View>
      </View>

      {compactSearch ? null : (
        <View style={{ paddingHorizontal: gutter, paddingTop: space.sm }}>
          <View style={[styles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <HeaderGlyph name="search" color={colors.textSecondary} />
            <TextInput accessibilityLabel={title + ' search'} accessibilityHint="Search is not yet connected to the discovery service."
              editable={false} placeholder={searchPlaceholder} placeholderTextColor={colors.textSecondary}
              maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.searchInput, { color: colors.textPrimary }]} />
            <View accessible accessibilityLabel="Voice search is not available yet" style={styles.searchAction}>
              <HeaderGlyph name="microphone" color={colors.textSecondary} />
            </View>
            <View accessible accessibilityLabel="Search filters are not available yet" style={styles.searchAction}>
              <HeaderGlyph name="filter" color={colors.textSecondary} />
            </View>
          </View>
        </View>
      )}

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingHorizontal: gutter, paddingBottom: space.xxl + touch.tabBarHeight + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.column, { maxWidth: contentWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function SectionHeading({ title, actionLabel, onAction }: { readonly title: string; readonly actionLabel?: string; readonly onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeading}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      {actionLabel !== undefined && onAction !== undefined ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={styles.sectionAction}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.sectionActionText, { color: colors.textSecondary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function CategoryChip({ label, selected = false, onPress }: { readonly label: string; readonly selected?: boolean; readonly onPress?: () => void }) {
  const { colors } = useTheme();
  const content = <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.chipText, { color: selected ? colors.textOnAccent : colors.textPrimary }]}>{label}</Text>;
  const surfaceStyle = [styles.chip, { backgroundColor: selected ? colors.accent : colors.surface, borderColor: selected ? colors.accent : colors.hairline }];
  if (onPress !== undefined) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
        style={({ pressed }) => [styles.chipTouchTarget, { opacity: pressed ? 0.72 : 1 }]}>
        <View style={surfaceStyle}>{content}</View>
      </Pressable>
    );
  }
  return <View accessible style={[styles.chipTouchTarget, styles.chipStaticTarget]}><View style={surfaceStyle}>{content}</View></View>;
}

export function EmptyCollectionState({ title, description, compact = false }: { readonly title: string; readonly description: string; readonly compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.empty, compact ? styles.emptyCompact : null, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.emptyTitle, { color: colors.textPrimary }]}>{title}</Text>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.emptyDescription, { color: colors.textSecondary }]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, minHeight: 0 },
  header: { minHeight: 64, paddingHorizontal: space.lg, paddingBottom: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 },
  brand: { fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: '600', letterSpacing: -0.2 },
  locationPill: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  locationText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '500' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  iconButton: { width: 40, height: 40, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  disabledAction: { opacity: 0.55 },
  bellGlyph: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  bellBody: { position: 'absolute', top: 2, width: 14, height: 15, borderWidth: 1.5, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, borderBottomColor: 'transparent' },
  bellBase: { position: 'absolute', bottom: 3, width: 18, height: 1.5, borderRadius: radius.pill },
  bellDot: { position: 'absolute', bottom: 0, width: 3, height: 3, borderRadius: radius.pill },
  bagGlyph: { width: 20, height: 22, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 2 },
  bagBody: { width: 14, height: 14, borderWidth: 1.5, borderRadius: 3 },
  bagHandle: { position: 'absolute', top: 1, width: 8, height: 8, borderWidth: 1.5, borderBottomColor: 'transparent', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  searchGlyphShape: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  searchLens: { position: 'absolute', top: 1, left: 1, width: 11, height: 11, borderWidth: 1.5, borderRadius: radius.pill },
  searchHandle: { position: 'absolute', right: 1, bottom: 1, width: 7, height: 1.5, borderRadius: radius.pill, transform: [{ rotate: '45deg' }] },
  micGlyph: { width: 18, height: 22, alignItems: 'center', justifyContent: 'center' },
  micCapsule: { position: 'absolute', top: 1, width: 7, height: 12, borderWidth: 1.5, borderRadius: radius.pill },
  micStem: { position: 'absolute', bottom: 3, width: 1.5, height: 5 },
  micBase: { position: 'absolute', bottom: 3, width: 13, height: 7, borderWidth: 1.5, borderTopColor: 'transparent', borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  filterGlyph: { width: 18, height: 18, justifyContent: 'center', gap: 3 },
  filterLine: { height: 1.5, borderRadius: radius.pill },
  filterLineLong: { width: 15 },
  filterLineMedium: { width: 11, marginLeft: 2 },
  filterLineShort: { width: 7, marginLeft: 4 },
  searchAction: { width: 22, height: 28, alignItems: 'center', justifyContent: 'center' },
  search: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, gap: space.sm },
  searchGlyph: { fontSize: 20, lineHeight: 24 },
  searchInput: { flex: 1, minWidth: 0, fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, paddingVertical: space.xs },
  trailingGlyph: { fontSize: 18, lineHeight: 22, paddingHorizontal: space.xxs },
  scroll: { flex: 1, minHeight: 0 },
  content: { paddingTop: space.md },
  column: { width: '100%', alignSelf: 'center', gap: space.sm },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  sectionTitle: { flexShrink: 1, fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: typography.headline.weight, letterSpacing: typography.headline.letterSpacing },
  sectionAction: { minHeight: touch.minimum, justifyContent: 'center', paddingHorizontal: space.xs },
  sectionActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  chipTouchTarget: { minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingVertical: space.xxs, paddingHorizontal: space.xxs },
  chipStaticTarget: { alignSelf: 'flex-start' },
  chip: { minHeight: 28, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.sm, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  empty: { minHeight: 76, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, justifyContent: 'center', gap: space.xxs },
  emptyCompact: { minHeight: 60, paddingVertical: space.sm },
  emptyTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  emptyDescription: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
});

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
        <View accessible={false} style={discoveryFrameStyles.bellGlyph}>
          <View style={[discoveryFrameStyles.bellBody, { borderColor: color }]} />
          <View style={[discoveryFrameStyles.bellBase, { backgroundColor: color }]} />
          <View style={[discoveryFrameStyles.bellDot, { backgroundColor: color }]} />
        </View>
      );
    case 'bag':
      return (
        <View accessible={false} style={discoveryFrameStyles.bagGlyph}>
          <View style={[discoveryFrameStyles.bagHandle, { borderColor: color }]} />
          <View style={[discoveryFrameStyles.bagBody, { borderColor: color }]} />
        </View>
      );
    case 'search':
      return (
        <View accessible={false} style={discoveryFrameStyles.searchGlyphShape}>
          <View style={[discoveryFrameStyles.searchLens, { borderColor: color }]} />
          <View style={[discoveryFrameStyles.searchHandle, { backgroundColor: color }]} />
        </View>
      );
    case 'microphone':
      return (
        <View accessible={false} style={discoveryFrameStyles.micGlyph}>
          <View style={[discoveryFrameStyles.micCapsule, { borderColor: color }]} />
          <View style={[discoveryFrameStyles.micStem, { backgroundColor: color }]} />
          <View style={[discoveryFrameStyles.micBase, { borderColor: color }]} />
        </View>
      );
    case 'filter':
      return (
        <View accessible={false} style={discoveryFrameStyles.filterGlyph}>
          <View style={[discoveryFrameStyles.filterLine, discoveryFrameStyles.filterLineLong, { backgroundColor: color }]} />
          <View style={[discoveryFrameStyles.filterLine, discoveryFrameStyles.filterLineMedium, { backgroundColor: color }]} />
          <View style={[discoveryFrameStyles.filterLine, discoveryFrameStyles.filterLineShort, { backgroundColor: color }]} />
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
  /** When provided, the Discover search field submits live catalogue queries. */
  readonly searchValue?: string;
  readonly onSearchChange?: (value: string) => void;
  readonly onSearchSubmit?: () => void;
  readonly children: ReactNode;
}

/** Shared pearl/silver Home and Discover frame. Search and cart remain gated until their real services exist. */
export function DiscoveryFrame({ title, searchPlaceholder, onOpenNotifications, compactSearch = false, searchValue, onSearchChange, onSearchSubmit, children }: DiscoveryFrameProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { gutter, contentWidth } = useViewport();
  const searchEnabled = onSearchChange !== undefined && onSearchSubmit !== undefined;

  return (
    <View style={[discoveryFrameStyles.root, { backgroundColor: colors.canvas }]}>
      <View style={[discoveryFrameStyles.header, { borderBottomColor: colors.hairline, paddingTop: insets.top + space.xs }]}>
        <View style={discoveryFrameStyles.brandGroup}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.brand, { color: colors.textPrimary }]}>FYNX 2.0</Text>
          <View style={[discoveryFrameStyles.locationPill, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.locationText, { color: colors.textSecondary }]}>Location</Text>
          </View>
        </View>
        <View style={discoveryFrameStyles.headerActions}>
          {compactSearch ? (
            <View accessible accessibilityLabel="Search is not available yet"
              accessibilityHint="Universal search will be available when its route and service are ready."
              accessibilityState={{ disabled: true }}
              style={[discoveryFrameStyles.iconButton, discoveryFrameStyles.disabledAction, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
              <HeaderGlyph name="search" color={colors.textSecondary} />
            </View>
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={onOpenNotifications} hitSlop={8}
            style={({ pressed }) => [discoveryFrameStyles.iconButton, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 }]}>
            <HeaderGlyph name="bell" color={colors.textPrimary} />
          </Pressable>
          <View accessible accessibilityLabel="Cart is not available during the platform foundation phase"
            accessibilityHint="Marketplace cart and checkout will be enabled only after the commerce phase is approved."
            style={[discoveryFrameStyles.iconButton, discoveryFrameStyles.disabledAction, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
            <HeaderGlyph name="bag" color={colors.textSecondary} />
          </View>
        </View>
      </View>

      {compactSearch ? null : (
        <View style={{ paddingHorizontal: gutter, paddingTop: space.sm }}>
          <View style={[discoveryFrameStyles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <HeaderGlyph name="search" color={colors.textSecondary} />
            <TextInput accessibilityLabel={title + ' search'}
              accessibilityHint={searchEnabled
                ? 'Search product titles, descriptions and verified shop names. Find People below searches usernames.'
                : 'Search is not yet connected to the discovery service.'}
              editable={searchEnabled}
              value={searchEnabled ? searchValue ?? '' : undefined}
              onChangeText={searchEnabled ? onSearchChange : undefined}
              onSubmitEditing={searchEnabled ? onSearchSubmit : undefined}
              returnKeyType={searchEnabled ? 'search' : undefined}
              placeholder={searchPlaceholder} placeholderTextColor={colors.textSecondary}
              maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.searchInput, { color: colors.textPrimary }]} />
            {searchEnabled ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Submit Discover search" onPress={onSearchSubmit}
                style={[discoveryFrameStyles.submitSearch, { backgroundColor: colors.accent }]}>
                <Text style={[discoveryFrameStyles.submitSearchText, { color: colors.textOnAccent }]}>Search</Text>
              </Pressable>
            ) : null}
            <View accessible accessibilityLabel="Voice search is not available yet" style={discoveryFrameStyles.searchAction}>
              <HeaderGlyph name="microphone" color={colors.textSecondary} />
            </View>
            <View accessible accessibilityLabel="Search filters are not available yet" style={discoveryFrameStyles.searchAction}>
              <HeaderGlyph name="filter" color={colors.textSecondary} />
            </View>
          </View>
        </View>
      )}

      <ScrollView style={discoveryFrameStyles.scroll} contentContainerStyle={[discoveryFrameStyles.content, { paddingHorizontal: gutter, paddingBottom: space.xxl + touch.tabBarHeight + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <View style={[discoveryFrameStyles.column, { maxWidth: contentWidth }]}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function SectionHeading({ title, actionLabel, onAction }: { readonly title: string; readonly actionLabel?: string; readonly onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={discoveryFrameStyles.sectionHeading}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      {actionLabel !== undefined && onAction !== undefined ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={discoveryFrameStyles.sectionAction}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.sectionActionText, { color: colors.textSecondary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function CategoryChip({ label, selected = false, onPress }: { readonly label: string; readonly selected?: boolean; readonly onPress?: () => void }) {
  const { colors } = useTheme();
  const content = <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.chipText, { color: selected ? colors.textOnAccent : colors.textPrimary }]}>{label}</Text>;
  const surfaceStyle = [discoveryFrameStyles.chip, { backgroundColor: selected ? colors.accent : colors.surface, borderColor: selected ? colors.accent : colors.hairline }];
  if (onPress !== undefined) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
        style={({ pressed }) => [discoveryFrameStyles.chipTouchTarget, { opacity: pressed ? 0.72 : 1 }]}>
        <View style={surfaceStyle}>{content}</View>
      </Pressable>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`${label}, filter unavailable`}
      accessibilityHint="This category filter is not connected yet."
      accessibilityState={{ disabled: true }}
      style={[discoveryFrameStyles.chipTouchTarget, discoveryFrameStyles.chipStaticTarget, discoveryFrameStyles.chipUnavailable]}
    >
      <View style={surfaceStyle}>{content}</View>
    </View>
  );
}

export function EmptyCollectionState({ title, description, compact = false }: { readonly title: string; readonly description: string; readonly compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[discoveryFrameStyles.empty, compact ? discoveryFrameStyles.emptyCompact : null, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.emptyTitle, { color: colors.textPrimary }]}>{title}</Text>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[discoveryFrameStyles.emptyDescription, { color: colors.textSecondary }]}>{description}</Text>
    </View>
  );
}

export const discoveryFrameStyles = StyleSheet.create({
  root: { flex: 1, minHeight: 0 },
  header: { minHeight: 64, paddingHorizontal: space.lg, paddingBottom: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 },
  brand: { fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: '600', letterSpacing: -0.2 },
  locationPill: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  locationText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '500' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  iconButton: { width: touch.minimum, height: touch.minimum, minWidth: touch.minimum, minHeight: touch.minimum, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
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
  submitSearch: { minHeight: 34, minWidth: 62, borderRadius: radius.pill, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.sm },
  submitSearchText: { fontSize: typography.caption.fontSize, fontWeight: '700' },
  trailingGlyph: { fontSize: 18, lineHeight: 22, paddingHorizontal: space.xxs },
  scroll: { flex: 1, minHeight: 0 },
  content: { paddingTop: space.md },
  column: { width: '100%', alignSelf: 'center', gap: space.sm },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  sectionTitle: { flexShrink: 1, fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: typography.headline.weight, letterSpacing: typography.headline.letterSpacing },
  sectionAction: { minHeight: touch.minimum, justifyContent: 'center', paddingHorizontal: space.xs },
  sectionActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  chipTouchTarget: { minHeight: touch.minimum, minWidth: touch.minimum, justifyContent: 'center', alignItems: 'center', paddingVertical: space.xxs, paddingHorizontal: space.xxs },
  chipStaticTarget: { alignSelf: 'flex-start' },
  chipUnavailable: { opacity: 0.58 },
  chip: { minHeight: 28, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.sm, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  empty: { minHeight: 76, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, justifyContent: 'center', gap: space.xxs },
  emptyCompact: { minHeight: 60, paddingVertical: space.sm },
  emptyTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  emptyDescription: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
});

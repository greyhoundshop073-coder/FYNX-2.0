import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useViewport } from '../hooks/useViewport';
import { useTheme } from '../theme/ThemeProvider';

export interface DiscoveryFrameProps {
  readonly title: string;
  readonly searchPlaceholder: string;
  readonly onOpenNotifications: () => void;
  readonly children: ReactNode;
}

/** Shared pearl/silver Home and Discover frame. Search and cart remain gated until their real services exist. */
export function DiscoveryFrame({ title, searchPlaceholder, onOpenNotifications, children }: DiscoveryFrameProps) {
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
          <Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={onOpenNotifications} hitSlop={8}
            style={({ pressed }) => [styles.iconButton, { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.65 : 1 }]}>
            <Text accessible={false} style={[styles.iconText, { color: colors.textPrimary }]}>◉</Text>
          </Pressable>
          <View accessible accessibilityLabel="Cart is not available during the platform foundation phase"
            accessibilityHint="Marketplace cart and checkout will be enabled only after the commerce phase is approved."
            style={[styles.iconButton, styles.disabledAction, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
            <Text accessible={false} style={[styles.iconText, { color: colors.textSecondary }]}>▣</Text>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: gutter, paddingTop: space.sm }}>
        <View style={[styles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text accessible={false} style={[styles.searchGlyph, { color: colors.textSecondary }]}>⌕</Text>
          <TextInput accessibilityLabel={title + ' search'} accessibilityHint="Search is not yet connected to the discovery service."
            editable={false} placeholder={searchPlaceholder} placeholderTextColor={colors.textSecondary}
            maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.searchInput, { color: colors.textPrimary }]} />
          <Text accessible={false} style={[styles.trailingGlyph, { color: colors.textSecondary }]}>♩</Text>
          <Text accessible={false} style={[styles.trailingGlyph, { color: colors.textSecondary }]}>☷</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingHorizontal: gutter, paddingBottom: space.xxl }]} keyboardShouldPersistTaps="handled">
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
    return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [surfaceStyle, { opacity: pressed ? 0.72 : 1 }]}>{content}</Pressable>;
  }
  return <View accessible style={surfaceStyle}>{content}</View>;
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
  iconText: { fontSize: 18, lineHeight: 22 },
  search: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, gap: space.sm },
  searchGlyph: { fontSize: 20, lineHeight: 24 },
  searchInput: { flex: 1, minWidth: 0, fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, paddingVertical: space.xs },
  trailingGlyph: { fontSize: 18, lineHeight: 22, paddingHorizontal: space.xxs },
  scroll: { flex: 1, minHeight: 0 },
  content: { paddingTop: space.md },
  column: { width: '100%', alignSelf: 'center', gap: space.lg },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  sectionTitle: { flexShrink: 1, fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: typography.headline.weight, letterSpacing: typography.headline.letterSpacing },
  sectionAction: { minHeight: 32, justifyContent: 'center', paddingHorizontal: space.xs },
  sectionActionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  chip: { minHeight: 36, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
  empty: { minHeight: 76, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, justifyContent: 'center', gap: space.xxs },
  emptyCompact: { minHeight: 60, paddingVertical: space.sm },
  emptyTitle: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  emptyDescription: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
});

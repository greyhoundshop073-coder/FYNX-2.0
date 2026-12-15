import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  maxFontSizeMultiplier,
  motion,
  radius,
  space,
  tabLabels,
  tabs,
  touch,
  typography,
  type TabKey,
} from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface TabBarProps {
  readonly active: TabKey;
  readonly onSelect: (tab: TabKey) => void;
}

/** Geometric glyphs only: no icon font, no remote asset, no invented artwork. */
function TabGlyph({ tab, color }: { tab: TabKey; color: string }) {
  const base = { borderColor: color } as const;
  switch (tab) {
    case 'home':
      return <View style={[styles.glyph, { borderWidth: 2, borderBottomWidth: 2, borderTopLeftRadius: 6, borderTopRightRadius: 6 }, base]} />;
    case 'discover':
      return <View style={[styles.glyphCircle, base, { borderWidth: 2 }]} />;
    case 'create':
      return (
        <View style={[styles.glyphCircle, base, { borderWidth: 2, alignItems: 'center', justifyContent: 'center' }]}>
          <View style={[styles.plusHorizontal, { backgroundColor: color }]} />
          <View style={[styles.plusVertical, { backgroundColor: color }]} />
        </View>
      );
    case 'messages':
      return <View style={[styles.glyph, { borderWidth: 2, borderRadius: radius.sm }, base]} />;
    case 'me':
      return (
        <View style={styles.person}>
          <View style={[styles.personHead, { backgroundColor: color }]} />
          <View style={[styles.personBody, { backgroundColor: color }]} />
        </View>
      );
  }
}

/**
 * The five-tab shell is a locked product decision. Order comes from the token
 * package so a screen cannot quietly add, rename or reorder a tab.
 */
export function TabBar({ active, onSelect }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const duration = reducedMotion ? motion.reduced : motion.fast;
  /**
   * React Native ignores transitionDuration; react-native-web honours it. Typed
   * through ViewStyle so the native build keeps a single style contract.
   */
  const webTransition = { transitionDuration: `${duration}ms` } as unknown as ViewStyle;

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: colors.mirrorStart,
          borderTopColor: colors.hairline,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      {tabs.map((tab) => {
        const selected = tab === active;
        const tint = selected ? colors.textPrimary : colors.textSecondary;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            aria-selected={selected}
            accessibilityLabel={tabLabels[tab]}
            onPress={() => onSelect(tab)}
            style={[styles.item, { minHeight: touch.tabBarHeight, opacity: selected ? 1 : 0.86 }]}
          >
            <View
              style={[
                styles.indicator,
                { backgroundColor: selected ? colors.accent : 'transparent' },
                webTransition,
              ]}
            />
            <TabGlyph tab={tab} color={tint} />
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              numberOfLines={1}
              style={[
                styles.label,
                { color: tint, fontWeight: selected ? '600' : typography.caption.weight },
              ]}
            >
              {tabLabels[tab]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    elevation: 12,
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'stretch',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: space.sm,
    paddingBottom: space.sm,
    gap: space.xs,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: touch.minVisualIndicator,
    height: 2,
    borderRadius: radius.pill,
  },
  label: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  glyph: { width: 18, height: 16 },
  glyphCircle: { width: 18, height: 18, borderRadius: radius.pill },
  plusHorizontal: { width: 8, height: 2 },
  plusVertical: { position: 'absolute', width: 2, height: 8 },
  person: { width: 18, height: 18, alignItems: 'center', justifyContent: 'flex-end' },
  personHead: { width: 7, height: 7, borderRadius: radius.pill, marginBottom: 2 },
  personBody: { width: 14, height: 7, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
});

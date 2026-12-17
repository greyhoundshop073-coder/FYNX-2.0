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
      return (
        <View style={tabBarStyles.house} accessible={false}>
          <View style={[tabBarStyles.houseRoofLeft, { backgroundColor: color }]} />
          <View style={[tabBarStyles.houseRoofRight, { backgroundColor: color }]} />
          <View style={[tabBarStyles.houseBody, { borderColor: color }]} />
          <View style={[tabBarStyles.houseDoor, { backgroundColor: color }]} />
        </View>
      );
    case 'discover':
      return (
        <View style={[tabBarStyles.compass, { borderColor: color }]} accessible={false}>
          <View style={[tabBarStyles.compassNeedle, { backgroundColor: color }]} />
          <View style={[tabBarStyles.compassCentre, { backgroundColor: color }]} />
        </View>
      );
    case 'create':
      return (
        <View style={[tabBarStyles.glyphCircle, base, { borderWidth: 2, alignItems: 'center', justifyContent: 'center' }]}>
          <View style={[tabBarStyles.plusHorizontal, { backgroundColor: color }]} />
          <View style={[tabBarStyles.plusVertical, { backgroundColor: color }]} />
        </View>
      );
    case 'messages':
      return (
        <View style={[tabBarStyles.messageBubble, { borderColor: color }]} accessible={false}>
          <View style={[tabBarStyles.messageTail, { borderLeftColor: color }]} />
        </View>
      );
    case 'me':
      return (
        <View style={tabBarStyles.person}>
          <View style={[tabBarStyles.personHead, { backgroundColor: color }]} />
          <View style={[tabBarStyles.personBody, { backgroundColor: color }]} />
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
        tabBarStyles.bar,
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
            style={[tabBarStyles.item, { minHeight: touch.tabBarHeight, opacity: selected ? 1 : 0.86 }]}
          >
            <View
              style={[
                tabBarStyles.indicator,
                { backgroundColor: selected ? colors.accent : 'transparent' },
                webTransition,
              ]}
            />
            <TabGlyph tab={tab} color={tint} />
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              numberOfLines={1}
              style={[
                tabBarStyles.label,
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

export const tabBarStyles = StyleSheet.create({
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
  house: { width: 20, height: 20, alignItems: 'center', justifyContent: 'flex-end' },
  houseRoofLeft: { position: 'absolute', top: 4, left: 2, width: 11, height: 1.8, borderRadius: 2, transform: [{ rotate: '-42deg' }] },
  houseRoofRight: { position: 'absolute', top: 4, right: 2, width: 11, height: 1.8, borderRadius: 2, transform: [{ rotate: '42deg' }] },
  houseBody: { width: 14, height: 11, borderWidth: 1.8, borderTopWidth: 0, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, marginBottom: 1 },
  houseDoor: { position: 'absolute', bottom: 1, width: 3.5, height: 6, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  compass: { width: 18, height: 18, borderWidth: 1.8, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  compassNeedle: { width: 2, height: 12, borderRadius: 2, transform: [{ rotate: '38deg' }] },
  compassCentre: { position: 'absolute', width: 3, height: 3, borderRadius: radius.pill },
  glyphCircle: { width: 18, height: 18, borderRadius: radius.pill },
  plusHorizontal: { width: 8, height: 1.8 },
  plusVertical: { position: 'absolute', width: 1.8, height: 8 },
  messageBubble: { width: 19, height: 15, borderWidth: 1.8, borderRadius: 5, alignItems: 'flex-end', justifyContent: 'flex-end' },
  messageTail: { position: 'absolute', left: 2, bottom: -3, width: 6, height: 6, borderLeftWidth: 1.8, borderBottomWidth: 1.8, borderBottomLeftRadius: 2, backgroundColor: 'transparent', transform: [{ rotate: '-12deg' }] },
  person: { width: 19, height: 19, alignItems: 'center', justifyContent: 'flex-end' },
  personHead: { width: 7, height: 7, borderRadius: radius.pill, marginBottom: 2 },
  personBody: { width: 15, height: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
});

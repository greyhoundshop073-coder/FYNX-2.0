import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface AssistantEntryProps {
  readonly title?: string;
  readonly description: string;
  readonly onPress: () => void;
}

/** Compact secondary AI entry shared by Home and Messages. */
export function AssistantEntry({ title = 'FYNX AI Assistant', description, onPress }: AssistantEntryProps) {
  const { colors } = useTheme();
  return (
    <View style={[assistantEntryStyles.container, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <View style={[assistantEntryStyles.orb, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}>
        <Text accessible={false} style={[assistantEntryStyles.orbMark, { color: colors.textPrimary }]}>✦</Text>
      </View>
      <View style={assistantEntryStyles.copy}>
        <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[assistantEntryStyles.title, { color: colors.textPrimary }]}>{title}</Text>
        <Text numberOfLines={2} maxFontSizeMultiplier={maxFontSizeMultiplier} style={[assistantEntryStyles.description, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Ask AI" onPress={onPress} hitSlop={6}
        style={({ pressed }) => [assistantEntryStyles.actionTouch, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={[assistantEntryStyles.action, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[assistantEntryStyles.actionText, { color: colors.textPrimary }]}>Ask AI</Text>
        </View>
      </Pressable>
    </View>
  );
}

export const assistantEntryStyles = StyleSheet.create({
  container: { minHeight: 60, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.sm, paddingVertical: space.xs, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  orb: { width: 30, height: 30, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  orbMark: { fontSize: 17, lineHeight: 20 },
  copy: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  description: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  actionTouch: { minHeight: 44, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.xxs },
  action: { minHeight: 28, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, paddingHorizontal: space.sm, justifyContent: 'center', alignItems: 'center' },
  actionText: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight, fontWeight: '600' },
});

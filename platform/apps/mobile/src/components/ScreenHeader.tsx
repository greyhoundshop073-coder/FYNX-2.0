import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface ScreenHeaderProps {
  readonly title: string;
  /** Secondary line that states what the screen is for, never a fake count. */
  readonly subtitle?: string;
  /** Real back action. Without it the header renders no back control at all. */
  readonly onBack?: () => void;
  /** Names the destination, so the control says where it actually goes. */
  readonly backLabel?: string;
  readonly headerAction?: ReactNode;
}

/**
 * The header owns the title. Screens never draw their own page title, which is
 * what previously produced duplicated headings per screen.
 */
export function ScreenHeader({ title, subtitle, onBack, backLabel, headerAction }: ScreenHeaderProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { borderBottomColor: colors.hairline, paddingTop: insets.top + space.sm }]}>
      {onBack !== undefined ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Back to ${backLabel ?? 'previous screen'}`}
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [
            styles.back,
            { borderColor: colors.hairline, opacity: pressed ? 0.72 : 1 },
          ]}
        >
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.backText, { color: colors.textPrimary }]}
          >
            {`\u2039 ${backLabel ?? 'Back'}`}
          </Text>
        </Pressable>
      ) : null}
      <View style={styles.headingRow}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.title, { color: colors.textPrimary }]}
        >
          {title}
        </Text>
        {headerAction}
      </View>
      {subtitle !== undefined ? (
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.subtitle, { color: colors.textSecondary }]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    paddingTop: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: space.xxs,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  back: {
    alignSelf: 'flex-start',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: space.xxs,
  },
  backText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
  },
  title: {
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
    letterSpacing: typography.title.letterSpacing,
    fontWeight: typography.title.weight,
    flexShrink: 1,
  },
  subtitle: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
  },
});

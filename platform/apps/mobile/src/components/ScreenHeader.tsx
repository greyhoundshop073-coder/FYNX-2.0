import { StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface ScreenHeaderProps {
  readonly title: string;
  /** Secondary line that states what the screen is for, never a fake count. */
  readonly subtitle?: string;
}

/**
 * The header owns the title. Screens never draw their own page title, which is
 * what previously produced duplicated headings per screen.
 */
export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { borderBottomColor: colors.hairline }]}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.title, { color: colors.textPrimary }]}
      >
        {title}
      </Text>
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
  title: {
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
    letterSpacing: typography.title.letterSpacing,
    fontWeight: typography.title.weight,
  },
  subtitle: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
  },
});

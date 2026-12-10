import { StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export type ScreenStateKind = 'empty' | 'loading' | 'error' | 'offline' | 'gated';

export interface ScreenStateProps {
  readonly kind: ScreenStateKind;
  readonly title: string;
  readonly description: string;
  /** Only shown for `error`/`offline`; a retry must be an offered action, not a lie. */
  readonly onRetry?: () => void;
}

/**
 * One component owns every non-happy state so no screen invents its own wording
 * and no screen ever renders invented content to fill space.
 */
export function ScreenState({ kind, title, description, onRetry }: ScreenStateProps) {
  const { colors } = useTheme();
  const accent =
    kind === 'error' ? colors.danger : kind === 'gated' ? colors.warning : colors.textSecondary;

  return (
    <View style={[styles.container, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.title, { color: colors.textPrimary }]}
      >
        {title}
      </Text>
      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.description, { color: colors.textSecondary }]}
      >
        {description}
      </Text>
      {onRetry !== undefined && (kind === 'error' || kind === 'offline') ? (
        <Text
          accessibilityRole="button"
          onPress={onRetry}
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.retry, { color: colors.focus }]}
        >
          Try again
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.xl,
    gap: space.sm,
  },
  dot: { width: 8, height: 8, borderRadius: radius.pill, marginBottom: space.xs },
  title: {
    fontSize: typography.headline.fontSize,
    lineHeight: typography.headline.lineHeight,
    letterSpacing: typography.headline.letterSpacing,
    fontWeight: typography.headline.weight,
  },
  description: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  retry: {
    marginTop: space.sm,
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
});

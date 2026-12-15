import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface SectionProps {
  /** Section heading; the screen header still owns the page title. */
  readonly title: string;
  readonly description?: string;
  readonly children?: ReactNode;
}

/**
 * Section frame for the approved VIS-01/VIS-02 compositions. Sections keep the
 * vertical hierarchy identical across Home and Discover, and a section without
 * canonical data renders an `ScreenState` inside it rather than placeholder
 * content, so the layout is complete without inventing anything.
 */
export function Section({ title, description, children }: SectionProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.title, { color: colors.textPrimary }]}
      >
        {title}
      </Text>
      {description !== undefined ? (
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.description, { color: colors.textSecondary }]}
        >
          {description}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  title: {
    fontSize: typography.headline.fontSize,
    lineHeight: typography.headline.lineHeight,
    letterSpacing: typography.headline.letterSpacing,
    fontWeight: typography.headline.weight,
  },
  description: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});

import { StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface SearchFieldProps {
  readonly label?: string;
}

/**
 * The single search control shared by Home and Discover, so search is never
 * duplicated on a screen (VIS-01/VIS-02 correction). It stays disabled until
 * the discovery API exists: a search box that returned fabricated results
 * would misrepresent the product.
 */
export function SearchField({ label = 'Search FYNX' }: SearchFieldProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel={label}
        placeholder="Search people, posts and products"
        placeholderTextColor={colors.textSecondary}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        editable={false}
        style={[
          styles.input,
          { borderColor: colors.hairline, backgroundColor: colors.surface, color: colors.textPrimary },
        ]}
      />
      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.note, { color: colors.textSecondary }]}
      >
        Search activates when the discovery API is connected. It is disabled rather than returning
        fabricated results.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.xs },
  input: {
    minHeight: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    fontSize: typography.body.fontSize,
  },
  note: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});

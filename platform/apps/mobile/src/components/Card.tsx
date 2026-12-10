import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { useTheme } from '../theme/ThemeProvider';

export interface CardProps {
  readonly title: string;
  readonly description: string;
  /** Rendered as a subordinate row, used for Seller Centre inside Marketplace. */
  readonly nestedLabel?: string;
  readonly nestedDescription?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly badge?: string;
}

/**
 * A surface card. Cards describe real destinations only: no invented counts,
 * ratings, prices or images are drawn here.
 */
export function Card({
  title,
  description,
  nestedLabel,
  nestedDescription,
  actionLabel,
  onAction,
  badge,
}: CardProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <View style={styles.titleRow}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.title, { color: colors.textPrimary }]}
        >
          {title}
        </Text>
        {badge !== undefined ? (
          <View style={[styles.badge, { borderColor: colors.warning }]}>
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.badgeText, { color: colors.warning }]}
            >
              {badge}
            </Text>
          </View>
        ) : null}
      </View>

      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.description, { color: colors.textSecondary }]}
      >
        {description}
      </Text>

      {nestedLabel !== undefined ? (
        <View style={[styles.nested, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.nestedTitle, { color: colors.textPrimary }]}
          >
            {nestedLabel}
          </Text>
          {nestedDescription !== undefined ? (
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.nestedDescription, { color: colors.textSecondary }]}
            >
              {nestedDescription}
            </Text>
          ) : null}
        </View>
      ) : null}

      {actionLabel !== undefined ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={[styles.action, { backgroundColor: colors.accent, borderColor: colors.accent }]}
        >
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.actionText, { color: colors.textOnAccent }]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  title: {
    flexShrink: 1,
    fontSize: typography.headline.fontSize,
    lineHeight: typography.headline.lineHeight,
    letterSpacing: typography.headline.letterSpacing,
    fontWeight: typography.headline.weight,
  },
  badge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
  },
  badgeText: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: typography.label.weight,
  },
  description: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  nested: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.xxs,
    marginTop: space.xs,
  },
  nestedTitle: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: '600',
  },
  nestedDescription: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  action: {
    marginTop: space.sm,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
});

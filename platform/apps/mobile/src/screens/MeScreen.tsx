import { StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

/**
 * Wallet is planned but its money movements are gated (DEC-020). The row states
 * the gate instead of offering an action that would fail.
 */
export function MeScreen() {
  const { colors } = useTheme();

  return (
    <Screen title="Me" subtitle="Your profile, account and settings">
      <Card
        title="Profile"
        description="Sign in to see your profile, posts and saved items. No placeholder profile is shown."
      />
      <Card
        title="Wallet"
        description="Planned. Funding, withdrawal, custody, escrow and payouts require provider and legal approval, so no money movement is offered."
        badge="Gated"
      />
      <Card
        title="Settings"
        description="Account security, privacy, notifications, language (English, Hausa, Igbo, Yoruba) and appearance."
      />
      <View style={[styles.footer, { borderColor: colors.hairline }]}>
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.footerText, { color: colors.textSecondary }]}
        >
          FYNX 2.0 · Phase 2 shell
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space.md,
    borderRadius: radius.sm,
  },
  footerText: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
});

import { StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { ConnectionCard } from '../components/ConnectionCard';
import { Screen } from '../shell/Screen';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useTheme } from '../theme/ThemeProvider';

export interface MeScreenProps {
  /** Optional override for tests and preview hosts; defaults to EXPO_PUBLIC_API_BASE_URL. */
  readonly apiBaseUrl?: string;
  /** Disable the automatic round trip (tests render statically). */
  readonly autoCheckHealth?: boolean;
}

/**
 * Wallet is planned but its money movements are gated (DEC-020). The row states
 * the gate instead of offering an action that would fail. The connection card
 * shows the real backend round trip, including failures, so the shell never
 * implies a connection it has not verified.
 */
export function MeScreen({ apiBaseUrl, autoCheckHealth = true }: MeScreenProps = {}) {
  const { colors } = useTheme();
  const health = useHealthCheck({
    autoStart: autoCheckHealth,
    ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }),
  });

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
        gated
      />
      <Card
        title="Settings"
        description="Account security, privacy, notifications, language (English, Hausa, Igbo, Yoruba) and appearance."
      />
      <ConnectionCard state={health.state} baseUrl={health.baseUrl} onRetry={health.retry} />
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

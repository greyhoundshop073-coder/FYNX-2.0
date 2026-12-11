import { Pressable, StyleSheet, Text, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import type { HealthView } from '../hooks/useHealthCheck';
import { useTheme } from '../theme/ThemeProvider';

export interface ConnectionCardProps {
  readonly state: HealthView;
  readonly baseUrl: string;
  /** Real retry: performs the liveness + readiness round trip again. */
  readonly onRetry: () => void;
}

interface Presentation {
  readonly badge: string;
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string | null;
}

function present(state: HealthView, baseUrl: string): Presentation {
  switch (state.phase) {
    case 'idle':
      return {
        badge: 'Not checked',
        title: 'Backend connection',
        description: `The shell calls ${baseUrl}/health and /health/ready. Nothing has been requested yet.`,
        actionLabel: 'Check connection',
      };
    case 'loading':
      return {
        badge: 'Checking',
        title: 'Backend connection',
        description: `Requesting ${baseUrl}/health and ${baseUrl}/health/ready.`,
        actionLabel: null,
      };
    case 'ok':
      return {
        badge: 'Live',
        title: `Connected to ${state.snapshot.service}`,
        description: [
          `API v1 answered in ${state.snapshot.latencyMs}ms.`,
          `PostgreSQL ready in ${state.snapshot.databaseLatencyMs}ms.`,
          `Uptime ${Math.round(state.snapshot.uptimeSeconds)}s.`,
        ].join(' '),
        actionLabel: 'Check again',
      };
    case 'offline':
      return {
        badge: 'Offline',
        title: 'Backend unreachable',
        description: state.message,
        actionLabel: 'Try again',
      };
    case 'error':
      return {
        badge: 'Error',
        title: 'Backend reported a problem',
        description: state.message,
        actionLabel: 'Try again',
      };
  }
}

/**
 * Shows the real result of the mobile→backend round trip. The badge is text, not
 * colour alone, so the state survives colour-blindness and greyscale. The action
 * only appears when it would actually do something.
 */
export function ConnectionCard({ state, baseUrl, onRetry }: ConnectionCardProps) {
  const { colors } = useTheme();
  const view = present(state, baseUrl);

  return (
    <View
      style={[styles.container, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
    >
      <View style={styles.headerRow}>
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.title, { color: colors.textPrimary }]}
        >
          {view.title}
        </Text>
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[styles.badge, { color: colors.textSecondary, borderColor: colors.hairline }]}
        >
          {view.badge}
        </Text>
      </View>
      <Text
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[styles.description, { color: colors.textSecondary }]}
      >
        {view.description}
      </Text>
      {view.actionLabel !== null ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={view.actionLabel}
          onPress={onRetry}
          style={({ pressed }) => [
            styles.action,
            { borderColor: colors.hairline, opacity: pressed ? 0.72 : 1 },
          ]}
        >
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.actionText, { color: colors.textPrimary }]}
          >
            {view.actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  title: {
    flexShrink: 1,
    fontSize: typography.headline.fontSize,
    lineHeight: typography.headline.lineHeight,
    fontWeight: typography.headline.weight,
  },
  badge: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.sm,
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
  description: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  action: {
    alignSelf: 'flex-start',
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
});

import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { NotificationApiError } from '../api/notifications';
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  type NotificationCategory,
  type NotificationPreferencesPatch,
  type NotificationPreferencesSnapshot,
} from '../api/notifications';
import { ScreenState } from '../components/ScreenState';
import { identityTokenStore } from '../security/identity-token-store';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

export interface NotificationPreferencesScreenProps {
  readonly onBack: () => void;
  readonly apiBaseUrl?: string;
}

type Phase = 'loading' | 'signed-out' | 'error' | 'ready';
interface QuietHoursDraft {
  readonly enabled: boolean;
  readonly startLocal: string;
  readonly endLocal: string;
  readonly timeZone: string;
}

const CATEGORY_LABELS: Readonly<Record<NotificationCategory, string>> = {
  messages: 'Messages',
  social: 'Social activity',
  marketplace: 'Marketplace',
  orders: 'Orders',
  security: 'Security',
  account: 'Account',
  financial: 'Financial activity',
  product_updates: 'Product updates',
};

const CATEGORY_DESCRIPTIONS: Readonly<Record<NotificationCategory, string>> = {
  messages: 'New messages and mentions in conversations.',
  social: 'Replies and reactions to your posts.',
  marketplace: 'Listing and shop activity.',
  orders: 'Order status and fulfilment updates.',
  security: 'Sign-ins, password changes and account protection.',
  account: 'Important changes to your FYNX account.',
  financial: 'Payment and transaction status.',
  product_updates: 'FYNX product and AI activity updates.',
};

function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function isLocalTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value }).format(new Date(0));
    return value.length > 0 && value.length <= 64;
  } catch {
    return false;
  }
}

function draftFrom(snapshot: NotificationPreferencesSnapshot): QuietHoursDraft {
  return {
    enabled: snapshot.quietHours.enabled,
    startLocal: snapshot.quietHours.startLocal ?? '22:00',
    endLocal: snapshot.quietHours.endLocal ?? '07:00',
    timeZone: snapshot.quietHours.timeZone ?? deviceTimeZone(),
  };
}

export function NotificationPreferencesScreen({ onBack, apiBaseUrl }: NotificationPreferencesScreenProps) {
  const { colors } = useTheme();
  const [phase, setPhase] = useState<Phase>('loading');
  const [snapshot, setSnapshot] = useState<NotificationPreferencesSnapshot | null>(null);
  const [quietDraft, setQuietDraft] = useState<QuietHoursDraft>({
    enabled: false, startLocal: '22:00', endLocal: '07:00', timeZone: deviceTimeZone(),
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setPhase('signed-out');
        setSnapshot(null);
        return;
      }
      const next = await getNotificationPreferences(token, { ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }) });
      setSnapshot(next);
      setQuietDraft(draftFrom(next));
      setPhase('ready');
    } catch (cause) {
      if (cause instanceof NotificationApiError && cause.status === 401) {
        setPhase('signed-out');
        setSnapshot(null);
        setError(cause.message);
      } else {
        setPhase((current) => current === 'ready' ? 'ready' : 'error');
        setError(cause instanceof Error ? cause.message : 'FYNX could not load notification preferences.');
      }
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    void load();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const submit = useCallback(async (
    patch: NotificationPreferencesPatch,
    optimistic?: NotificationPreferencesSnapshot,
  ) => {
    if (snapshot === null) return;
    const before = snapshot;
    setError(null);
    setSuccess(null);
    if (optimistic !== undefined) setSnapshot(optimistic);
    setSaving(true);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setPhase('signed-out');
        setSnapshot(before);
        return;
      }
      const next = await updateNotificationPreferences(
        token,
        patch,
        { ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }) },
      );
      setSnapshot(next);
      if (patch.quietHours !== undefined) setQuietDraft(draftFrom(next));
      setSuccess('Your notification preferences are saved.');
    } catch (cause) {
      if (cause instanceof NotificationApiError && cause.status === 401) {
        setPhase('signed-out');
        setSnapshot(null);
        setError(cause.message);
      } else {
        setSnapshot(before);
        setError(cause instanceof Error ? cause.message : 'FYNX could not save this change. Your previous setting was restored.');
      }
    } finally {
      setSaving(false);
    }
  }, [apiBaseUrl, snapshot]);

  const updateCategory = useCallback(async (
    category: NotificationCategory,
    channel: 'inApp' | 'push',
    value: boolean,
  ) => {
    if (snapshot === null) return;
    const current = snapshot.preferences.find((item) => item.category === category);
    if (current === undefined || current.locked) return;
    if (channel === 'push' && (!snapshot.pushAvailable || !snapshot.pushConsentGranted)) return;
    const optimistic: NotificationPreferencesSnapshot = {
      ...snapshot,
      preferences: snapshot.preferences.map((item) => {
        if (item.category !== category) return item;
        return channel === 'inApp' ? { ...item, inApp: value } : { ...item, push: value };
      }),
    };
    const update = channel === 'inApp' ? { category, inApp: value } : { category, push: value };
    await submit({ updates: [update] }, optimistic);
  }, [snapshot, submit]);

  const saveQuietHours = useCallback(async () => {
    if (quietDraft.enabled) {
      if (!isLocalTime(quietDraft.startLocal) || !isLocalTime(quietDraft.endLocal) || quietDraft.startLocal === quietDraft.endLocal || !isTimeZone(quietDraft.timeZone)) {
        setError('Enter two different HH:mm times and a valid IANA time zone before saving quiet hours.');
        return;
      }
      await submit({
        updates: [],
        quietHours: {
          enabled: true,
          startLocal: quietDraft.startLocal,
          endLocal: quietDraft.endLocal,
          timeZone: quietDraft.timeZone,
        },
      });
    } else {
      await submit({ updates: [], quietHours: { enabled: false } });
    }
  }, [quietDraft, submit]);

  const grantPushConsent = useCallback(async () => {
    await submit({
      updates: [],
      pushConsent: { action: 'grant', policyVersion: 'push-delivery-consent-v1' },
    });
  }, [submit]);

  const withdrawPushConsent = useCallback(async () => {
    await submit({ updates: [], pushConsent: { action: 'withdraw' } });
  }, [submit]);

  const resetDefaults = useCallback(async () => {
    if (snapshot === null) return;
    const updates = snapshot.preferences
      .filter((item) => !item.locked)
      .map((item) => ({ category: item.category, inApp: true, push: false }));
    await submit({
      updates,
      quietHours: { enabled: false },
      pushConsent: { action: 'withdraw' },
    });
  }, [snapshot, submit]);

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }} tintColor={colors.accent} />
  );

  return (
    <Screen title="Notifications" subtitle="Manage your notification preferences" onBack={onBack} backLabel="previous screen" refreshControl={refreshControl}>
      {error ? <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>{error}</Text> : null}
      {success ? <Text style={[styles.message, { color: colors.success }]}>{success}</Text> : null}
      {phase === 'signed-out' ? (
        <ScreenState kind="gated" title="Sign in to manage preferences" description="Notification settings belong to your FYNX account." />
      ) : phase === 'loading' && snapshot === null ? (
        <ScreenState kind="loading" title="Loading preferences" description="Checking your saved notification settings." />
      ) : phase === 'error' && snapshot === null ? (
        <ScreenState kind="error" title="Preferences could not load" description={error ?? 'Try again when your connection is available.'} onRetry={() => { void refresh(); }} />
      ) : snapshot !== null ? (
        <>
          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" style={[styles.panelTitle, { color: colors.textPrimary }]}>In-app notifications</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>Changes are saved by FYNX. Required security, account and financial alerts stay on.</Text>
            {snapshot.preferences.map((preference) => (
              <View key={preference.category} style={[styles.categoryRow, { borderTopColor: colors.hairline }]}>
                <View style={styles.categoryText}>
                  <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.categoryTitle, { color: colors.textPrimary }]}>{CATEGORY_LABELS[preference.category]}</Text>
                  <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.description, { color: colors.textSecondary }]}>{CATEGORY_DESCRIPTIONS[preference.category]}</Text>
                  {preference.locked ? (
                    <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.lockReason, { color: colors.warning }]}>Locked: {preference.lockReason ?? 'Required notifications cannot be muted.'}</Text>
                  ) : null}
                </View>
                <View style={styles.switchColumn}>
                  <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>In-app</Text>
                  <Switch
                    accessibilityLabel={CATEGORY_LABELS[preference.category] + ' in-app notifications'}
                    value={preference.inApp}
                    disabled={saving || preference.locked}
                    onValueChange={(value) => { void updateCategory(preference.category, 'inApp', value); }}
                    trackColor={{ true: colors.accent }}
                  />
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" style={[styles.panelTitle, { color: colors.textPrimary }]}>Push notifications</Text>
            {snapshot.pushAvailable ? (
              <>
                <Text style={[styles.description, { color: colors.textSecondary }]}>The push provider is available. Explicit consent is required before enabling categories; device permission may also be required.</Text>
                {!snapshot.pushConsentGranted ? (
                  <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void grantPushConsent(); }} style={[styles.action, { borderColor: colors.hairline, opacity: saving ? 0.5 : 1 }]}>
                    <Text style={[styles.actionText, { color: colors.textPrimary }]}>Enable push notifications</Text>
                  </Pressable>
                ) : (
                  <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void withdrawPushConsent(); }} style={[styles.action, { borderColor: colors.hairline, opacity: saving ? 0.5 : 1 }]}>
                    <Text style={[styles.actionText, { color: colors.textPrimary }]}>Turn off push notifications</Text>
                  </Pressable>
                )}
                {snapshot.preferences.map((preference) => (
                  <View key={preference.category + '-push'} style={[styles.pushRow, { borderTopColor: colors.hairline }]}>
                    <Text style={[styles.categoryTitle, { color: colors.textPrimary }]}>{CATEGORY_LABELS[preference.category]}</Text>
                    <Switch
                      accessibilityLabel={CATEGORY_LABELS[preference.category] + ' push notifications'}
                      value={preference.push}
                      disabled={saving || preference.locked || !snapshot.pushConsentGranted}
                      onValueChange={(value) => { void updateCategory(preference.category, 'push', value); }}
                      trackColor={{ true: colors.accent }}
                    />
                  </View>
                ))}
              </>
            ) : (
              <Text style={[styles.description, { color: colors.textSecondary }]}>Push delivery is unavailable until the existing FCM provider and device configuration are verified. FYNX will not request operating-system push permission or register a device token while delivery is unavailable.</Text>
            )}
            {snapshot.pushUnavailableReason ? <Text style={[styles.lockReason, { color: colors.warning }]}>Provider status: {snapshot.pushUnavailableReason.replaceAll('_', ' ')}</Text> : null}
          </View>

          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text accessibilityRole="header" style={[styles.panelTitle, { color: colors.textPrimary }]}>Quiet hours</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>Save your preferred local time window for future push delivery. It is not enforced until push delivery and scheduling are enabled.</Text>
            <View style={styles.quietToggle}>
              <Text style={[styles.categoryTitle, { color: colors.textPrimary }]}>Enable quiet hours</Text>
              <Switch
                accessibilityLabel="Enable quiet hours"
                value={quietDraft.enabled}
                disabled={saving}
                onValueChange={(enabled) => setQuietDraft((current) => ({ ...current, enabled }))}
                trackColor={{ true: colors.accent }}
              />
            </View>
            {quietDraft.enabled ? (
              <>
                <View style={styles.timeFields}>
                  <View style={styles.timeField}>
                    <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>Start (HH:mm)</Text>
                    <TextInput accessibilityLabel="Quiet hours start time" value={quietDraft.startLocal} onChangeText={(startLocal) => setQuietDraft((current) => ({ ...current, startLocal }))} keyboardType="numbers-and-punctuation" maxLength={5} placeholder="22:00" style={[styles.input, { color: colors.textPrimary, borderColor: colors.hairline }]} />
                  </View>
                  <View style={styles.timeField}>
                    <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>End (HH:mm)</Text>
                    <TextInput accessibilityLabel="Quiet hours end time" value={quietDraft.endLocal} onChangeText={(endLocal) => setQuietDraft((current) => ({ ...current, endLocal }))} keyboardType="numbers-and-punctuation" maxLength={5} placeholder="07:00" style={[styles.input, { color: colors.textPrimary, borderColor: colors.hairline }]} />
                  </View>
                </View>
                <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>Time zone (IANA)</Text>
                <TextInput accessibilityLabel="Quiet hours time zone" value={quietDraft.timeZone} onChangeText={(timeZone) => setQuietDraft((current) => ({ ...current, timeZone }))} autoCapitalize="none" maxLength={64} placeholder="Africa/Lagos" style={[styles.input, { color: colors.textPrimary, borderColor: colors.hairline }]} />
                <Text style={[styles.description, { color: colors.textSecondary }]}>Suggested times are 22:00–07:00 in your device time zone. They are not saved until you choose Save quiet hours.</Text>
              </>
            ) : null}
            <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void saveQuietHours(); }} style={[styles.action, { borderColor: colors.hairline, opacity: saving ? 0.5 : 1 }]}>
              <Text style={[styles.actionText, { color: colors.textPrimary }]}>{saving ? 'Saving…' : 'Save quiet hours'}</Text>
            </Pressable>
          </View>

          <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void resetDefaults(); }} style={[styles.reset, { borderColor: colors.hairline, opacity: saving ? 0.5 : 1 }]}>
            <Text style={[styles.actionText, { color: colors.textPrimary }]}>Reset preferences to defaults</Text>
          </Pressable>
          {loading ? <Text style={[styles.description, { color: colors.textSecondary }]}>Refreshing saved settings…</Text> : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  panel: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  panelTitle: { fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: '600' },
  description: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  categoryRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.sm, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  categoryText: { flex: 1, gap: space.xxs },
  categoryTitle: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight, fontWeight: '600' },
  lockReason: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  switchColumn: { minWidth: 76, alignItems: 'center', gap: space.xxs },
  switchLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  action: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md },
  actionText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  pushRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth },
  quietToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  timeFields: { flexDirection: 'row', gap: space.sm },
  timeField: { flex: 1, gap: space.xxs },
  input: { minHeight: 46, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: typography.body.fontSize },
  reset: { minHeight: 48, justifyContent: 'center', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md },
});

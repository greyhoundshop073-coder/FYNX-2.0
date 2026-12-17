import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { ConnectionCard } from '../components/ConnectionCard';
import { Screen } from '../shell/Screen';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { useOwnProfile } from '../hooks/useOwnProfile';
import type { ProfileVisibility } from '../api/profiles';
import { useTheme } from '../theme/ThemeProvider';
import { emitNotificationsChanged } from '../state/notification-events';
import { NotificationsScreen } from './NotificationsScreen';
import type { IdentitySessionRecord } from '../api/identity';

export interface MeScreenProps {
  readonly apiBaseUrl?: string;
  readonly autoCheckHealth?: boolean;
  readonly onOpenNotificationPreferences?: () => void;
}

type FormMode = 'sign-in' | 'create-account';

export function MeScreen({ apiBaseUrl, autoCheckHealth = true, onOpenNotificationPreferences }: MeScreenProps = {}) {
  const { colors } = useTheme();
  const [mode, setMode] = useState<FormMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [sessionsVisible, setSessionsVisible] = useState(false);
  const [sessions, setSessions] = useState<IdentitySessionRecord[]>([]);
  const [sessionsBusy, setSessionsBusy] = useState(false);
  const [sessionsMessage, setSessionsMessage] = useState<string | null>(null);
  const identity = useIdentitySession({ baseUrl: apiBaseUrl });
  const signedIn = identity.state.phase === 'signed-in';
  const ownProfile = useOwnProfile(signedIn, {
    ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }),
  });
  const [profileDraft, setProfileDraft] = useState<{
    username: string;
    displayName: string;
    bio: string;
    visibility: ProfileVisibility;
  }>({ username: '', displayName: '', bio: '', visibility: 'public' });
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  useEffect(() => {
    if (ownProfile.state.phase === 'ready') {
      setProfileDraft({
        username: ownProfile.state.profile.username,
        displayName: ownProfile.state.profile.displayName,
        bio: ownProfile.state.profile.bio,
        visibility: ownProfile.state.profile.visibility,
      });
    }
  }, [ownProfile.state]);

  const saveProfile = async (): Promise<void> => {
    setProfileMessage(null);
    try {
      await ownProfile.save({
        username: profileDraft.username.trim(),
        displayName: profileDraft.displayName.trim(),
        bio: profileDraft.bio.trim(),
        visibility: profileDraft.visibility,
      });
      setProfileMessage('Profile saved.');
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'FYNX could not save your profile.');
    }
  };
  const health = useHealthCheck({
    autoStart: autoCheckHealth,
    ...(apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl }),
  });

  const submit = async (): Promise<void> => {
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
      setFormMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setFormMessage('Your password must contain between 12 and 128 characters.');
      return;
    }
    setFormMessage(null);
    try {
      if (mode === 'create-account') {
        await identity.createAccount(normalizedEmail, password);
      } else {
        await identity.signIn(normalizedEmail, password);
      }
      emitNotificationsChanged();
      setPassword('');
    } catch (error) {
      setFormMessage(
        error instanceof Error
          ? error.message
          : 'FYNX could not complete sign-in. Please try again.',
      );
    }
  };

  const openSessions = async (): Promise<void> => {
    setSessionsVisible(true);
    setSessionsBusy(true);
    setSessionsMessage(null);
    try {
      setSessions(await identity.listSessions());
    } catch (error) {
      setSessionsMessage(error instanceof Error ? error.message : 'FYNX could not load your active sessions.');
    } finally {
      setSessionsBusy(false);
    }
  };

  const revokeOtherSession = async (sessionId: string): Promise<void> => {
    setSessionsBusy(true);
    setSessionsMessage(null);
    try {
      const revoked = await identity.revokeSession(sessionId);
      if (!revoked) {
        setSessionsMessage('That session is no longer active or does not belong to this account.');
      }
      setSessions(await identity.listSessions());
    } catch (error) {
      setSessionsMessage(error instanceof Error ? error.message : 'FYNX could not revoke that session.');
    } finally {
      setSessionsBusy(false);
    }
  };

  return (
    <Screen title="Me" subtitle="Your profile, account and settings">
      {signedIn ? (
        <View
          style={[
            styles.accountCard,
            { backgroundColor: colors.surface, borderColor: colors.hairline },
          ]}
        >
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.cardTitle, { color: colors.textPrimary }]}
          >
            Public profile
          </Text>
          {ownProfile.state.phase === 'loading' ? (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              Loading your profile…
            </Text>
          ) : null}
          {ownProfile.state.phase === 'error' ? (
            <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>
              {ownProfile.state.message}
            </Text>
          ) : null}
          {ownProfile.state.phase === 'ready' ? (
            <>
              <TextInput
                accessibilityLabel="Username"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!ownProfile.busy}
                maxLength={30}
                onChangeText={(username) => setProfileDraft((current) => ({ ...current, username }))}
                placeholder="Username"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
                ]}
                value={profileDraft.username}
              />
              <TextInput
                accessibilityLabel="Display name"
                editable={!ownProfile.busy}
                maxLength={60}
                onChangeText={(displayName) => setProfileDraft((current) => ({ ...current, displayName }))}
                placeholder="Display name"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
                ]}
                value={profileDraft.displayName}
              />
              <TextInput
                accessibilityLabel="Bio"
                editable={!ownProfile.busy}
                maxLength={160}
                multiline
                onChangeText={(bio) => setProfileDraft((current) => ({ ...current, bio }))}
                placeholder="Short bio"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  styles.bioInput,
                  { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
                ]}
                value={profileDraft.bio}
              />
              <View style={styles.visibilityRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: profileDraft.visibility === 'public' }}
                  disabled={ownProfile.busy}
                  onPress={() => setProfileDraft((current) => ({ ...current, visibility: 'public' }))}
                  style={[
                    styles.visibilityOption,
                    {
                      borderColor: profileDraft.visibility === 'public' ? colors.accent : colors.hairline,
                      backgroundColor: colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text style={[styles.secondaryActionText, { color: colors.textPrimary }]}>Public</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: profileDraft.visibility === 'private' }}
                  disabled={ownProfile.busy}
                  onPress={() => setProfileDraft((current) => ({ ...current, visibility: 'private' }))}
                  style={[
                    styles.visibilityOption,
                    {
                      borderColor: profileDraft.visibility === 'private' ? colors.accent : colors.hairline,
                      backgroundColor: colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text style={[styles.secondaryActionText, { color: colors.textPrimary }]}>Private</Text>
                </Pressable>
              </View>
              {profileMessage ? (
                <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>
                  {profileMessage}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: ownProfile.busy }}
                disabled={ownProfile.busy}
                onPress={() => { void saveProfile(); }}
                style={({ pressed }) => [
                  styles.primaryAction,
                  { backgroundColor: colors.accent, opacity: pressed || ownProfile.busy ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.primaryActionText, { color: colors.textOnAccent }]}>
                  {ownProfile.busy ? 'Saving…' : 'Save profile'}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}
      {signedIn ? (
        <View
          style={[
            styles.accountCard,
            { backgroundColor: colors.surface, borderColor: colors.hairline },
          ]}
        >
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.cardTitle, { color: colors.textPrimary }]}
          >
            Your FYNX account
          </Text>
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.accountEmail, { color: colors.textPrimary }]}
          >
            {identity.state.user.email}
          </Text>
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.description, { color: colors.textSecondary }]}
          >
            Account type: {identity.state.user.role}
          </Text>
          {identity.state.message ? (
            <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>
              {identity.state.message}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: identity.busy }}
            disabled={identity.busy}
            onPress={() => { void identity.signOut().then(emitNotificationsChanged); }}
            style={({ pressed }) => [
              styles.secondaryAction,
              {
                borderColor: colors.hairline,
                opacity: pressed || identity.busy ? 0.65 : 1,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.secondaryActionText, { color: colors.textPrimary }]}
            >
              {identity.busy ? 'Signing out…' : 'Sign out'}
            </Text>
          </Pressable>
        </View>
      ) : identity.state.phase === 'unsupported' ? (
        <Card
          title="Sign in to FYNX"
          description="Secure sign-in is available in the installed FYNX app. This browser preview does not store account tokens."
        />
      ) : (
        <View
          style={[
            styles.accountCard,
            { backgroundColor: colors.surface, borderColor: colors.hairline },
          ]}
        >
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.cardTitle, { color: colors.textPrimary }]}
          >
            {mode === 'sign-in' ? 'Welcome back' : 'Create your FYNX account'}
          </Text>
          <Text
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            style={[styles.description, { color: colors.textSecondary }]}
          >
            {mode === 'sign-in'
              ? 'Sign in to access your profile and account.'
              : 'Create your account with an email address and a password of at least 12 characters.'}
          </Text>

          {identity.state.phase === 'restoring' ? (
            <Text style={[styles.message, { color: colors.textSecondary }]}>
              Checking your saved sign-in…
            </Text>
          ) : null}

          <TextInput
            accessibilityLabel="Email address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            editable={!identity.busy}
            keyboardType="email-address"
            maxLength={254}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={colors.textSecondary}
            returnKeyType="next"
            style={[
              styles.input,
              {
                borderColor: colors.hairline,
                color: colors.textPrimary,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
            textContentType="emailAddress"
            value={email}
          />
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            editable={!identity.busy}
            onChangeText={setPassword}
            onSubmitEditing={() => { void submit(); }}
            placeholder="Password (minimum 12 characters)"
            placeholderTextColor={colors.textSecondary}
            returnKeyType="go"
            secureTextEntry
            style={[
              styles.input,
              {
                borderColor: colors.hairline,
                color: colors.textPrimary,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
            textContentType={mode === 'sign-in' ? 'password' : 'newPassword'}
            value={password}
          />

          {identity.state.phase === 'signed-out' && identity.state.message ? (
            <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>
              {identity.state.message}
            </Text>
          ) : null}
          {formMessage ? (
            <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>
              {formMessage}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: identity.busy || identity.state.phase === 'restoring' }}
            disabled={identity.busy || identity.state.phase === 'restoring'}
            onPress={() => { void submit(); }}
            style={({ pressed }) => [
              styles.primaryAction,
              { backgroundColor: colors.accent, opacity: pressed || identity.busy ? 0.7 : 1 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.primaryActionText, { color: colors.textOnAccent }]}
            >
              {identity.busy
                ? 'Please wait…'
                : mode === 'sign-in'
                  ? 'Sign in'
                  : 'Create account'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={identity.busy}
            onPress={() => {
              setFormMessage(null);
              setMode((current) =>
                current === 'sign-in' ? 'create-account' : 'sign-in',
              );
            }}
            style={styles.modeSwitch}
          >
            <Text
              maxFontSizeMultiplier={maxFontSizeMultiplier}
              style={[styles.modeSwitchText, { color: colors.textSecondary }]}
            >
              {mode === 'sign-in'
                ? 'New to FYNX? Create an account'
                : 'Already have an account? Sign in'}
            </Text>
          </Pressable>
        </View>
      )}

      <Card
        title="Wallet"
        description="Planned. Funding, withdrawal, custody, escrow and payouts require provider and legal approval, so no money movement is offered."
        badge="Gated"
      />
      <Card
        title="Notifications"
        description="Review account activity and manage notification preferences."
        actionLabel="Open Notifications"
        onAction={() => setNotificationsVisible(true)}
      />
      <Card
        title="Notification preferences"
        description="Choose which in-app categories can notify you and set quiet hours."
        {...(onOpenNotificationPreferences === undefined ? {} : { actionLabel: 'Manage preferences', onAction: onOpenNotificationPreferences })}
      />
      {signedIn ? (
        <Card
          title="Active sessions"
          description="Review other sign-ins to your account and revoke sessions you do not recognise."
          actionLabel="Manage sessions"
          onAction={() => { void openSessions(); }}
        />
      ) : null}
      <Card
        title="Settings"
        description="Account security, privacy, language (English, Hausa, Igbo, Yoruba) and appearance."
      />
      <ConnectionCard state={health.state} baseUrl={health.baseUrl} onRetry={health.retry} />
      <Modal visible={notificationsVisible} animationType="slide" onRequestClose={() => setNotificationsVisible(false)}>
        <NotificationsScreen onBack={() => setNotificationsVisible(false)} onOpenAccount={() => setNotificationsVisible(false)} apiBaseUrl={apiBaseUrl} />
      </Modal>
      <Modal visible={sessionsVisible} animationType="slide" onRequestClose={() => setSessionsVisible(false)}>
        <Screen title="Active sessions" subtitle="Only sessions belonging to your account are shown.">
          <Pressable
            accessibilityRole="button"
            onPress={() => setSessionsVisible(false)}
            style={[styles.secondaryAction, { borderColor: colors.hairline }]}
          >
            <Text style={[styles.secondaryActionText, { color: colors.textPrimary }]}>Back to account</Text>
          </Pressable>
          {sessionsBusy ? (
            <Text style={[styles.description, { color: colors.textSecondary }]}>Loading sessions…</Text>
          ) : null}
          {sessionsMessage ? (
            <Text accessibilityRole="alert" style={[styles.message, { color: colors.warning }]}>{sessionsMessage}</Text>
          ) : null}
          {!sessionsBusy && sessions.length === 0 && !sessionsMessage ? (
            <Text style={[styles.description, { color: colors.textSecondary }]}>No other active sessions were found.</Text>
          ) : null}
          {sessions.map((session) => (
            <View key={session.id} style={[styles.sessionCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
              <Text accessibilityRole="header" style={[styles.cardTitle, { color: colors.textPrimary }]}>
                {session.current ? 'This device' : 'Other signed-in session'}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Device: {session.deviceLabel ?? 'Unlabelled device'}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Signed in: {new Date(session.createdAt).toLocaleString()}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Last active: {new Date(session.lastSeenAt).toLocaleString()}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Expires: {new Date(session.expiresAt).toLocaleString()}
              </Text>
              {session.current ? (
                <Text style={[styles.description, { color: colors.textSecondary }]}>This is the session currently being used.</Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: sessionsBusy }}
                  disabled={sessionsBusy}
                  onPress={() => { void revokeOtherSession(session.id); }}
                  style={({ pressed }) => [
                    styles.secondaryAction,
                    { borderColor: colors.hairline, opacity: pressed || sessionsBusy ? 0.6 : 1 },
                  ]}
                >
                  <Text style={[styles.secondaryActionText, { color: colors.textPrimary }]}>
                    {sessionsBusy ? 'Please wait…' : 'Revoke this session'}
                  </Text>
                </Pressable>
              )}
            </View>
          ))}
        </Screen>
      </Modal>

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
  accountCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  sessionCard: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },

  cardTitle: {
    fontSize: typography.headline.fontSize,
    lineHeight: typography.headline.lineHeight,
    fontWeight: typography.headline.weight,
  },
  accountEmail: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    fontWeight: '600',
  },
  description: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  input: {
    minHeight: 52,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    fontSize: typography.body.fontSize,
  },
  bioInput: {
    minHeight: 84,
    paddingTop: space.sm,
    textAlignVertical: 'top',
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  visibilityOption: {
    flex: 1,
    minHeight: 44,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryAction: {
    minHeight: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    marginTop: space.xs,
  },
  primaryActionText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
  secondaryAction: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    marginTop: space.xs,
  },
  secondaryActionText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    fontWeight: typography.label.weight,
  },
  modeSwitch: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  modeSwitchText: {
    fontSize: typography.label.fontSize,
    lineHeight: typography.label.lineHeight,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
  },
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

import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { identityTokenStore } from '../security/identity-token-store';
import { useTheme } from '../theme/ThemeProvider';
import {
  activateTotp,
  cancelAccountDeletion,
  confirmEmailVerification,
  confirmPasswordRecovery,
  enrollTotp,
  getAccountDeletionStatus,
  listMfaFactors,
  requestAccountDeletion,
  requestEmailVerification,
  requestPasswordRecovery,
  revokeMfaFactor,
  type AccountDeletionState,
  type MfaFactor,
} from '../api/identity';

export interface IdentityLifecyclePanelProps {
  readonly signedIn: boolean;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly apiBaseUrl?: string;
  readonly onIdentityChanged?: () => void;
}

export function IdentityLifecyclePanel({
  signedIn, email, emailVerified, apiBaseUrl, onIdentityChanged,
}: IdentityLifecyclePanelProps) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState(email);
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deletionPassword, setDeletionPassword] = useState('');
  const [deletionConfirmation, setDeletionConfirmation] = useState('');
  const [deletion, setDeletion] = useState<AccountDeletionState | null>(null);
  const [factors, setFactors] = useState<MfaFactor[]>([]);
  const [totp, setTotp] = useState<{ factorId: string; secret: string; otpauthUri: string } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const options = apiBaseUrl === undefined ? {} : { baseUrl: apiBaseUrl };

  const loadProtectedState = useCallback(async () => {
    if (!signedIn) return;
    const token = await identityTokenStore.read();
    if (!token) return;
    const [status, listedFactors] = await Promise.all([
      getAccountDeletionStatus(token, options),
      listMfaFactors(token, options),
    ]);
    setDeletion(status.active);
    setFactors(listedFactors);
  }, [signedIn, apiBaseUrl]);

  useEffect(() => {
    void loadProtectedState().catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : 'Account security information could not be loaded.');
    });
  }, [loadProtectedState]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try { await action(); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'FYNX could not complete this action.'); }
    finally { setBusy(false); }
  };

  const sendVerification = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    const result = await requestEmailVerification(token, options);
    setMessage(result.status === 'already_verified' ? 'Your email is already verified.'
      : result.status === 'gated' ? 'Email verification is waiting for an approved email delivery provider.'
      : result.status === 'delivery_failed' ? 'The email provider could not deliver the verification message.'
      : 'Verification instructions have been sent to your email address.');
  });

  const confirmVerification = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    await confirmEmailVerification(token, verificationToken.trim(), options);
    setVerificationToken('');
    setMessage('Email address verified.');
    onIdentityChanged?.();
  });

  const sendRecovery = () => run(async () => {
    const result = await requestPasswordRecovery(recoveryEmail, options);
    setMessage(result.delivery === 'gated'
      ? 'Password recovery email is not available until the email delivery provider is configured.'
      : 'If an account exists for that address, recovery instructions will be sent.');
  });

  const finishRecovery = () => run(async () => {
    if (newPassword.length < 12 || newPassword.length > 128) throw new Error('Use a password between 12 and 128 characters.');
    await confirmPasswordRecovery(recoveryEmail, recoveryToken.trim(), newPassword, options);
    setRecoveryToken('');
    setNewPassword('');
    setMessage('Password changed. Sign in again on your devices.');
  });

  const startDeletion = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    if (deletionConfirmation.trim() !== 'DELETE') throw new Error('Type DELETE to confirm account deletion.');
    const state = await requestAccountDeletion(token, deletionPassword, options);
    setDeletion(state);
    setDeletionPassword('');
    setDeletionConfirmation('');
    setMessage('Deletion is scheduled with a 14-day grace period. This device remains signed in so you can cancel.');
    await loadProtectedState();
  });

  const stopDeletion = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    const state = await cancelAccountDeletion(token, options);
    setDeletion(state);
    setMessage('Account deletion cancelled.');
    await loadProtectedState();
  });

  const startTotp = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    const result = await enrollTotp(token, options);
    setTotp({ factorId: result.factorId, secret: result.secret, otpauthUri: result.otpauthUri });
    setMessage('Add this secret to your authenticator app. It will be used to verify sensitive account actions; then enter its current six-digit code.');
  });

  const finishTotp = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token || !totp) throw new Error('Start authenticator setup again.');
    await activateTotp(token, totp.factorId, totpCode.trim(), options);
    setTotp(null);
    setTotpCode('');
    await loadProtectedState();
    setMessage('Authenticator verification is active for sensitive account actions.');
  });

  const removeFactor = (factorId: string) => run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    await revokeMfaFactor(token, factorId, options);
    await loadProtectedState();
    setMessage('Authenticator for sensitive actions factor removed.');
  });

  const inputStyle = [styles.input, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted }];
  const buttonStyle = [styles.button, { backgroundColor: colors.accent }];
  const panelStyle = [styles.panel, { backgroundColor: colors.surface, borderColor: colors.hairline }];
  const textStyle = { color: colors.textPrimary };
  const mutedStyle = { color: colors.textSecondary };

  return (
    <View style={panelStyle}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.heading, textStyle]}>
        Account security and recovery
      </Text>
      {!signedIn ? (
        <>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.copy, mutedStyle]}>
            Forgot your password? Request a recovery email. For security, FYNX does not reveal whether an account exists.
          </Text>
          <TextInput accessibilityLabel="Recovery email" autoCapitalize="none" keyboardType="email-address" maxLength={254}
            onChangeText={setRecoveryEmail} placeholder="Email address" placeholderTextColor={colors.textSecondary}
            style={inputStyle} value={recoveryEmail} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={sendRecovery} style={buttonStyle}>
            <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>{busy ? 'Please wait…' : 'Send recovery instructions'}</Text>
          </Pressable>
          <TextInput accessibilityLabel="Recovery token" autoCapitalize="none" maxLength={128}
            onChangeText={setRecoveryToken} placeholder="Recovery token from email" placeholderTextColor={colors.textSecondary}
            style={inputStyle} value={recoveryToken} />
          <TextInput accessibilityLabel="New password" secureTextEntry maxLength={128}
            onChangeText={setNewPassword} placeholder="New password (12+ characters)" placeholderTextColor={colors.textSecondary}
            style={inputStyle} value={newPassword} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={finishRecovery} style={buttonStyle}>
            <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Reset password</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.copy, mutedStyle]}>
            {emailVerified ? 'Your email address is verified.' : 'Verify your email address to help protect account recovery.'}
          </Text>
          {!emailVerified ? (
            <>
              <Pressable accessibilityRole="button" disabled={busy} onPress={sendVerification} style={buttonStyle}>
                <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Send verification email</Text>
              </Pressable>
              <TextInput accessibilityLabel="Email verification token" autoCapitalize="none" maxLength={128}
                onChangeText={setVerificationToken} placeholder="Verification token" placeholderTextColor={colors.textSecondary}
                style={inputStyle} value={verificationToken} />
              <Pressable accessibilityRole="button" disabled={busy} onPress={confirmVerification} style={buttonStyle}>
                <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Confirm email</Text>
              </Pressable>
            </>
          ) : null}
          <Text accessibilityRole="header" style={[styles.subheading, textStyle]}>Two-step verification</Text>
          {factors.map((factor) => (
            <View key={factor.id} style={styles.factorRow}>
              <Text style={[styles.copy, textStyle]}>{factor.factorType.toUpperCase()} · {factor.status}</Text>
              <Pressable accessibilityRole="button" disabled={busy} onPress={() => removeFactor(factor.id)}>
                <Text style={[styles.link, { color: colors.accent }]}>Remove</Text>
              </Pressable>
            </View>
          ))}
          {totp ? (
            <>
              <Text selectable style={[styles.copy, textStyle]}>Authenticator secret: {totp.secret}</Text>
              <Text selectable style={[styles.copy, mutedStyle]}>Setup URI: {totp.otpauthUri}</Text>
              <TextInput accessibilityLabel="Authenticator code" keyboardType="number-pad" maxLength={6}
                onChangeText={setTotpCode} placeholder="Six-digit code" placeholderTextColor={colors.textSecondary}
                style={inputStyle} value={totpCode} />
              <Pressable accessibilityRole="button" disabled={busy} onPress={finishTotp} style={buttonStyle}>
                <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Activate authenticator</Text>
              </Pressable>
            </>
          ) : (
            <Pressable accessibilityRole="button" disabled={busy} onPress={startTotp} style={buttonStyle}>
              <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Set up authenticator app</Text>
            </Pressable>
          )}
          <Text accessibilityRole="header" style={[styles.subheading, textStyle]}>Account deletion</Text>
          {deletion?.status === 'requested' ? (
            <>
              <Text style={[styles.copy, mutedStyle]}>Deletion scheduled for {new Date(deletion.scheduledFor).toLocaleString()}. You can cancel during the grace period.</Text>
              <Pressable accessibilityRole="button" disabled={busy} onPress={stopDeletion} style={buttonStyle}>
                <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Cancel account deletion</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[styles.copy, mutedStyle]}>Requesting deletion starts a 14-day grace period and revokes other devices. Enter your current password and confirm.</Text>
              <TextInput accessibilityLabel="Current password for deletion" secureTextEntry maxLength={128}
                onChangeText={setDeletionPassword} placeholder="Current password" placeholderTextColor={colors.textSecondary}
                style={inputStyle} value={deletionPassword} />
              <TextInput accessibilityLabel="Type DELETE to confirm" autoCapitalize="characters" maxLength={6}
                onChangeText={setDeletionConfirmation} placeholder="Type DELETE to confirm" placeholderTextColor={colors.textSecondary}
                style={inputStyle} value={deletionConfirmation} />
              <Pressable accessibilityRole="button" disabled={busy || deletionPassword.length < 12 || deletionConfirmation.trim() !== 'DELETE'} onPress={startDeletion} style={buttonStyle}>
                <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Request account deletion</Text>
              </Pressable>
            </>
          )}
        </>
      )}
      {message ? <Text accessibilityRole="alert" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.message, mutedStyle]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  heading: { fontSize: typography.headline.fontSize, fontWeight: '700' },
  subheading: { fontSize: typography.body.fontSize, fontWeight: '700', marginTop: space.sm },
  copy: { fontSize: typography.label.fontSize, lineHeight: 21 },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize },
  button: { borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, alignItems: 'center' },
  buttonText: { fontSize: typography.body.fontSize, fontWeight: '700' },
  link: { fontSize: typography.label.fontSize, fontWeight: '700' },
  factorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  message: { fontSize: typography.label.fontSize, lineHeight: 21 },
});

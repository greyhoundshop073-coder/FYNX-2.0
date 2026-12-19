import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { reportContent, type ContentReportInput } from '../api/content';
import { blockProfile, followProfile, getDiscoverableProfile, unfollowProfile, type ProfileView } from '../api/profiles';
import { identityTokenStore } from '../security/identity-token-store';
import { useTheme } from '../theme/ThemeProvider';

export function ProfileDiscoveryPanel() {
  const { colors } = useTheme();
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [reportDetails, setReportDetails] = useState('');
  const [reportReason, setReportReason] = useState<ContentReportInput['reason']>('other');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try { await action(); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'FYNX could not complete this action.'); }
    finally { setBusy(false); }
  };

  const search = () => {
    setProfile(null);
    setMessage(null);
    return run(async () => {
    const token = await identityTokenStore.read();
    if (!token) throw new Error('Please sign in again.');
    const result = await getDiscoverableProfile(token, username);
    setProfile(result);
    setMessage(null);
    });
  };

  const toggleFollow = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token || !profile) throw new Error('Please sign in again.');
    const next = profile.relationship.following === null
      ? await followProfile(token, profile.username)
      : await unfollowProfile(token, profile.username);
    setProfile(next);
    setMessage(next.relationship.following === 'pending' ? 'Follow request sent.' :
      next.relationship.following === 'active' ? 'You are now following this profile.' : 'Follow removed.');
  });

  const block = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token || !profile) throw new Error('Please sign in again.');
    await blockProfile(token, profile.username);
    setProfile(null);
    setMessage('Profile blocked. It will no longer appear in your profile discovery or social feed.');
  });

  const confirmBlock = () => {
    if (!profile) return;
    Alert.alert(
      `Block @${profile.username}?`,
      'This profile will no longer be able to follow or message you, and its content will be hidden from your social feed.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Block profile', style: 'destructive', onPress: () => { void block(); } },
      ],
    );
  };

  const report = () => run(async () => {
    const token = await identityTokenStore.read();
    if (!token || !profile) throw new Error('Please sign in again.');
    await reportContent(token, {
      targetKind: 'profile',
      targetId: profile.userId,
      reason: reportReason,
      ...(reportDetails.trim() ? { details: reportDetails.trim() } : {}),
    });
    setReportDetails('');
    setReportReason('other');
    setMessage('Profile report submitted for moderation review.');
  });

  const panelStyle = [styles.panel, { backgroundColor: colors.surface, borderColor: colors.hairline }];
  const inputStyle = [styles.input, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted, color: colors.textPrimary }];
  const buttonStyle = [styles.button, { backgroundColor: colors.accent }];
  const mutedButtonStyle = [styles.button, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline, borderWidth: 1 }];
  const textStyle = { color: colors.textPrimary };
  const mutedStyle = { color: colors.textSecondary };

  return (
    <View style={panelStyle}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.heading, textStyle]}>
        Find people
      </Text>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.copy, mutedStyle]}>
        Search for a FYNX username to view a profile, follow, block or report it.
      </Text>
      <View style={styles.searchRow}>
        <TextInput accessibilityLabel="FYNX username" autoCapitalize="none" autoCorrect={false} maxLength={30}
          onChangeText={setUsername} onSubmitEditing={search} placeholder="Enter username" placeholderTextColor={colors.textSecondary}
          returnKeyType="search" style={[inputStyle, styles.searchInput]} value={username} />
        <Pressable accessibilityRole="button" disabled={busy || username.trim().length === 0} onPress={search} style={buttonStyle}>
          <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>Search</Text>
        </Pressable>
      </View>
      {profile ? (
        <View style={[styles.result, { borderColor: colors.hairline }]}>
          <Text style={[styles.name, textStyle]}>{profile.displayName}</Text>
          <Text style={[styles.copy, mutedStyle]}>@{profile.username} · {profile.accountType}</Text>
          {profile.bio ? <Text style={[styles.copy, textStyle]}>{profile.bio}</Text> : null}
          <Text style={[styles.copy, mutedStyle]}>{profile.followerCount} followers · {profile.followingCount} following</Text>
          {profile.restricted ? <Text style={[styles.copy, mutedStyle]}>This is a private profile. Follow to request access.</Text> : null}
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" disabled={busy} onPress={toggleFollow} style={buttonStyle}>
              <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>
                {profile.relationship.following === 'active' ? 'Unfollow' : profile.relationship.following === 'pending' ? 'Cancel request' : 'Follow'}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={confirmBlock} style={mutedButtonStyle}>
              <Text style={[styles.buttonText, textStyle]}>Block</Text>
            </Pressable>
          </View>
          <Text style={[styles.copy, mutedStyle]}>Report reason</Text>
          <View style={styles.reasonRow}>
            {(['spam', 'harassment', 'hate', 'sexual', 'violence', 'misinformation', 'other'] as const).map((reason) => (
              <Pressable key={reason} accessibilityRole="button" accessibilityState={{ selected: reportReason === reason }}
                onPress={() => setReportReason(reason)}
                style={[styles.reasonChip, { backgroundColor: reportReason === reason ? colors.accent : colors.surfaceMuted, borderColor: colors.hairline }]}>
                <Text style={[styles.reasonText, { color: reportReason === reason ? colors.textOnAccent : colors.textPrimary }]}>{reason}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput accessibilityLabel="Report details (optional)" maxLength={500} multiline
            onChangeText={setReportDetails} placeholder="Tell us what is wrong (optional)" placeholderTextColor={colors.textSecondary}
            style={[inputStyle, styles.reportInput]} value={reportDetails} />
          <Pressable accessibilityRole="button" disabled={busy} onPress={report} style={mutedButtonStyle}>
            <Text style={[styles.buttonText, textStyle]}>Report profile</Text>
          </Pressable>
        </View>
      ) : null}
      {message ? <Text accessibilityRole="alert" maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.copy, mutedStyle]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  heading: { fontSize: typography.headline.fontSize, lineHeight: typography.headline.lineHeight, fontWeight: '600' },
  copy: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight },
  name: { fontSize: typography.title.fontSize, lineHeight: typography.title.lineHeight, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  searchInput: { flex: 1 },
  button: { minHeight: 44, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontSize: typography.label.fontSize, fontWeight: '600' },
  result: { borderTopWidth: 1, paddingTop: space.md, gap: space.sm },
  actions: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  reportInput: { minHeight: 72, textAlignVertical: 'top' },
  reasonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  reasonChip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xs },
  reasonText: { fontSize: typography.caption.fontSize, fontWeight: '600', textTransform: 'capitalize' },
});

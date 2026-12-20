import { useCallback, useEffect, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from '../components/Card';
import { ScreenState } from '../components/ScreenState';
import { SectionHeading } from '../components/DiscoveryFrame';
import { Screen } from '../shell/Screen';
import { useIdentitySession } from '../hooks/useIdentitySession';
import { identityTokenStore } from '../security/identity-token-store';
import {
  acceptContentUgcPolicy,
  createContentPost,
  createContentStory,
  getContentUgcPolicy,
  discardContentDraft,
  listContentDrafts,
  publishContentDraft,
  saveContentDraft,
  updateContentDraft,
  type ContentDraft,
  type ContentUgcPolicy,
  type ContentVisibility,
  type StoryVisibility,
} from '../api/content';
import { useTheme } from '../theme/ThemeProvider';

type CreateMode = 'post' | 'story';

export function getCreateActionAvailability(
  busy: boolean,
  policy: Pick<ContentUgcPolicy, 'enabled' | 'accepted'> | null,
  hasUnuploadedMedia = false,
): { readonly canSaveDraft: boolean; readonly canPublish: boolean } {
  return {
    canSaveDraft: !busy && !hasUnuploadedMedia,
    canPublish: !busy && !hasUnuploadedMedia && policy?.enabled === true && policy.accepted === true,
  };
}
const MEDIA_ID_SPLIT = /[\s,]+/;
const MEDIA_GATE_NOTE =
  'Selected photos and videos stay on this device until the private storage provider and content scanner are configured. Nothing is uploaded yet.';

export interface DraftComposerState {
  readonly mode: CreateMode;
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly groupId: string;
  readonly mediaIdsText: string;
}

export function draftToComposerState(draft: ContentDraft): DraftComposerState {
  const visibility: ContentVisibility =
    draft.kind === 'story' && draft.visibility === 'group' ? 'public' : draft.visibility;
  return {
    mode: draft.kind,
    body: draft.body,
    visibility,
    groupId: draft.kind === 'post' ? draft.groupId ?? '' : '',
    mediaIdsText: draft.mediaIds.join(', '),
  };
}

export function createPreviewSummary(input: {
  readonly mode: CreateMode;
  readonly body: string;
  readonly visibility: ContentVisibility;
  readonly groupId: string;
  readonly mediaIds: readonly string[];
}): { readonly kind: string; readonly body: string; readonly visibility: string; readonly media: string } {
  return {
    kind: input.mode === 'post' ? 'Post preview' : '24-hour story preview',
    body: input.body.trim().length > 0 ? input.body.trim() : 'No content written yet',
    visibility: input.visibility === 'group' && input.mode === 'post'
      ? `Community ${input.groupId.trim() || '(community ID required)'}`
      : `${input.visibility.charAt(0).toUpperCase()}${input.visibility.slice(1)}`,
    media: input.mediaIds.length === 0
      ? 'No media attached'
      : `${input.mediaIds.length} ready media ${input.mediaIds.length === 1 ? 'asset' : 'assets'} attached`,
  };
}

function parseMediaIds(raw: string): string[] {
  return raw
    .split(MEDIA_ID_SPLIT)
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

/** Native Create Studio backed by the content API; web keeps an honest gated preview. */
export function CreateScreen() {
  const { colors } = useTheme();
  const identity = useIdentitySession();
  const native = Platform.OS !== 'web';
  const signedIn = identity.state.phase === 'signed-in';
  const [mode, setMode] = useState<CreateMode>('post');
  const [body, setBody] = useState('');
  const [visibility, setVisibility] = useState<ContentVisibility>('public');
  const [groupId, setGroupId] = useState('');
  const [mediaIdsText, setMediaIdsText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<readonly ContentDraft[]>([]);
  const [draftsError, setDraftsError] = useState<string | null>(null);
  const [ugcPolicy, setUgcPolicy] = useState<ContentUgcPolicy | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [standardsAccepted, setStandardsAccepted] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const actionAvailability = getCreateActionAvailability(busy, ugcPolicy, selectedMedia.length > 0);

  const resetComposer = useCallback((): void => {
    setEditingDraftId(null);
    setMode('post');
    setBody('');
    setVisibility('public');
    setGroupId('');
    setMediaIdsText('');
    setSelectedMedia([]);
    setPreviewOpen(false);
  }, []);

  const editDraft = (draft: ContentDraft): void => {
    const state = draftToComposerState(draft);
    setEditingDraftId(draft.id);
    setMode(state.mode);
    setBody(state.body);
    setVisibility(state.visibility);
    setGroupId(state.groupId);
    setMediaIdsText(state.mediaIdsText);
    setPreviewOpen(true);
    setMessage('Editing saved draft. Save changes or publish when ready.');
  };

  const loadDrafts = useCallback(async (): Promise<void> => {
    if (!native || !signedIn) return;
    setDraftsError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setDraftsError('Please sign in again to load drafts.');
        return;
      }
      try {
        const policy = await getContentUgcPolicy(token);
        setUgcPolicy(policy);
        setTermsAccepted(policy.accepted);
        setStandardsAccepted(policy.accepted);
      } catch {
        setUgcPolicy(null);
      }
      const page = await listContentDrafts(token, { limit: 20 });
      setDrafts(page.items);
    } catch (error) {
      setDraftsError(error instanceof Error ? error.message : 'FYNX could not load your drafts.');
    }
  }, [native, signedIn]);

  useEffect(() => {
    void loadDrafts();
  }, [loadDrafts]);

  const openPolicy = async (url: string | null): Promise<void> => {
    if (url === null) return;
    try {
      await Linking.openURL(url);
    } catch {
      setMessage('FYNX could not open that policy link. Please try again later.');
    }
  };

  const acceptPolicies = async (): Promise<void> => {
    if (!ugcPolicy?.enabled || ugcPolicy.policyVersion === null || !termsAccepted || !standardsAccepted || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await acceptContentUgcPolicy(token, ugcPolicy.policyVersion);
      const policy = await getContentUgcPolicy(token);
      setUgcPolicy(policy);
      setTermsAccepted(policy.accepted);
      setStandardsAccepted(policy.accepted);
      setMessage(policy.accepted ? 'Your acceptance has been recorded for the current policy version.' : 'FYNX could not confirm your policy acceptance.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'FYNX could not record your policy acceptance.');
    } finally {
      setBusy(false);
    }
  };

  const chooseMedia = async (source: 'camera' | 'library'): Promise<void> => {
    if (busy) return;
    setMessage(null);
    try {
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            quality: 0.85,
            videoMaxDuration: 60,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            quality: 0.85,
            videoMaxDuration: 60,
          });
      if (result.canceled) return;
      const picked = result.assets.filter((asset) => asset.uri.length > 0);
      if (picked.length === 0) {
        setMessage('No usable media was returned by your device.');
        return;
      }
      setSelectedMedia((current) => [...current, ...picked].slice(0, 5));
      setMessage('Media selected on this device. Upload is still safely paused until storage and scanning are configured.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'FYNX could not open the camera or photo library.');
    }
  };

  const removeSelectedMedia = (uri: string): void => {
    setSelectedMedia((current) => current.filter((asset) => asset.uri !== uri));
  };

  const submit = async (kind: 'publish' | 'draft'): Promise<void> => {
    if (!native || !signedIn) return;
    if (kind === 'publish' && (!ugcPolicy?.enabled || !ugcPolicy.accepted)) {
      setMessage(ugcPolicy?.message ?? 'Publishing is paused until the current Terms of Use and Community Standards can be verified and accepted. You can still save a private draft.');
      return;
    }
    if (selectedMedia.length > 0) {
      setMessage('These photos or videos are only selected on this device; they have not been uploaded or attached to your draft. Remove the selected files before saving or publishing text-only content. Upload is paused until private storage and trusted scanning are enabled.');
      return;
    }
    if (body.trim().length === 0) {
      setMessage('Write something before saving or publishing.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      const mediaIds = parseMediaIds(mediaIdsText);
      const group = mode === 'post' && groupId.trim() !== '' ? groupId.trim() : null;
      const storyVisibility: StoryVisibility = visibility === 'group' ? 'public' : visibility;
      const draftInput = {
        kind: mode,
        body: body.trim(),
        visibility: mode === 'story' ? storyVisibility : visibility,
        groupId: group,
        mediaIds,
      };
      if (kind === 'draft') {
        if (editingDraftId !== null) {
          await updateContentDraft(token, editingDraftId, draftInput);
          setMessage('Draft updated.');
        } else {
          await saveContentDraft(token, draftInput);
          setMessage('Draft saved.');
        }
        await loadDrafts();
        return;
      }
      if (editingDraftId !== null) {
        await updateContentDraft(token, editingDraftId, draftInput);
        await publishContentDraft(token, editingDraftId);
        setMessage('Draft published.');
      } else if (mode === 'story') {
        await createContentStory(token, { body: body.trim(), visibility: storyVisibility, mediaIds });
        setMessage('Story published.');
      } else {
        await createContentPost(token, { body: body.trim(), visibility, groupId: group, mediaIds });
        setMessage('Post published.');
      }
      resetComposer();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'FYNX could not save this creation.');
    } finally {
      setBusy(false);
    }
  };

  const publishDraft = async (draftId: string): Promise<void> => {
    if (!ugcPolicy?.enabled || !ugcPolicy.accepted) {
      setMessage(ugcPolicy?.message ?? 'Publishing is paused until the current Terms of Use and Community Standards can be verified and accepted.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await publishContentDraft(token, draftId);
      if (editingDraftId === draftId) resetComposer();
      setMessage('Draft published.');
      await loadDrafts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'FYNX could not publish that draft.');
    } finally {
      setBusy(false);
    }
  };

  const discardDraft = async (draftId: string): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await discardContentDraft(token, draftId);
      if (editingDraftId === draftId) resetComposer();
      setMessage('Draft discarded.');
      await loadDrafts();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'FYNX could not discard that draft.');
    } finally {
      setBusy(false);
    }
  };

  if (!native || !signedIn) {
    return (
      <Screen title="Create" subtitle="Create Studio">
        <SectionHeading title="Choose a creation mode" />
        <Card
          title="Post"
          description="Write a text post and save it as a private draft after signing in. Public publishing is paused until the approved UGC safety controls are operational."
          badge="Sign-in required"
        />
        <Card
          title="Photo and video"
          description="Select photos or videos after signing in on a supported device. Upload remains paused until private storage and trusted content inspection are configured."
          badge="Provider-gated"
        />
        <Card
          title="Story"
          description="Create and save Story drafts in the signed-in Create Studio. Public Story publishing remains subject to the UGC safety gate."
          badge="Safety-gated"
        />
        <SectionHeading title="Drafts" />
        <Card
          title="Private drafts"
          description="Sign in to save, edit and discard private drafts. A draft is not public until it is explicitly published and all server-side safety checks pass."
          badge="Sign-in required"
        />
        <ScreenState
          kind="gated"
          title={native ? "Sign in to use Create Studio" : "Create Studio requires the installed app"}
          description={native
            ? "Sign in to write posts, create Stories and manage private drafts. Public publishing remains paused until the UGC safety gate is enabled; media upload remains provider-gated."
            : "The browser preview does not provide native account storage or camera/gallery access. Install FYNX and sign in to use Create Studio."}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Create" subtitle="Create Studio">
      <SectionHeading title="Choose a creation mode" />
      <View style={styles.row}>
        {(['post', 'story'] as const).map((option) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: mode === option }}
            disabled={busy}
            key={option}
            onPress={() => setMode(option)}
            style={[
              styles.chip,
              {
                borderColor: mode === option ? colors.focus : colors.hairline,
                backgroundColor: mode === option ? colors.surfaceMuted : colors.surface,
              },
            ]}
          >
            <Text style={[styles.chipText, { color: colors.textPrimary }]}>
              {option === 'post' ? 'Post' : 'Story'}
            </Text>
          </Pressable>
        ))}
      </View>
      <Card
        title={editingDraftId !== null ? 'Edit saved draft' : mode === 'post' ? 'New post' : 'New 24-hour story'}
        description="Write your content. Attach already-processed media IDs separated by commas or spaces."
        badge={editingDraftId !== null ? 'Editing' : mode === 'post' ? 'Post' : 'Story'}
      />
      {ugcPolicy?.enabled ? (
        <View style={[styles.previewCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text accessibilityRole="header" style={[styles.draftMeta, { color: colors.textPrimary }]}>Safety and publishing requirements</Text>
          <Pressable accessibilityRole="link" onPress={() => void openPolicy(ugcPolicy.termsUrl)}>
            <Text style={[styles.chipText, { color: colors.accent }]}>Read Terms of Use</Text>
          </Pressable>
          <Pressable accessibilityRole="link" onPress={() => void openPolicy(ugcPolicy.communityStandardsUrl)}>
            <Text style={[styles.chipText, { color: colors.accent }]}>Read Community Standards</Text>
          </Pressable>
          <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>Support: {ugcPolicy.supportContact}</Text>
          {ugcPolicy.accepted ? (
            <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>Current policy version {ugcPolicy.policyVersion} accepted.</Text>
          ) : (
            <>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: termsAccepted }} disabled={busy}
                onPress={() => setTermsAccepted((value) => !value)} style={styles.row}>
                <Text style={[styles.chipText, { color: colors.textPrimary }]}>{termsAccepted ? '☑' : '□'} I agree to the Terms of Use</Text>
              </Pressable>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: standardsAccepted }} disabled={busy}
                onPress={() => setStandardsAccepted((value) => !value)} style={styles.row}>
                <Text style={[styles.chipText, { color: colors.textPrimary }]}>{standardsAccepted ? '☑' : '□'} I agree to the Community Standards</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={busy || !termsAccepted || !standardsAccepted}
                onPress={() => void acceptPolicies()}
                style={[styles.primary, { backgroundColor: colors.accent, opacity: busy || !termsAccepted || !standardsAccepted ? 0.5 : 1 }]}>
                <Text style={[styles.primaryText, { color: colors.canvas }]}>Accept and continue</Text>
              </Pressable>
            </>
          )}
        </View>
      ) : (
        <ScreenState kind="gated" title="Publishing is paused" description={ugcPolicy?.message ?? 'The approved Terms of Use, Community Standards and moderation support controls are not yet configured. Nothing can be published.'} />
      )}
      <ScreenState kind="gated" title="Uploads require the approved media provider" description={MEDIA_GATE_NOTE} />
      <View style={styles.row}>
        <Pressable accessibilityRole="button" disabled={busy}
          onPress={() => void chooseMedia('camera')}
          style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}>
          <Text style={[styles.primaryText, { color: colors.canvas }]}>Open camera</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={busy}
          onPress={() => void chooseMedia('library')}
          style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.chipText, { color: colors.textPrimary }]}>Choose from gallery</Text>
        </Pressable>
      </View>
      {selectedMedia.length > 0 ? (
        <View style={[styles.previewCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>
            Selected on this device · {selectedMedia.length}/5 · not uploaded
          </Text>
          {selectedMedia.map((asset) => (
            <View key={asset.assetId ?? asset.uri} style={styles.selectedMediaRow}>
              {asset.type === 'video' ? (
                <View style={[styles.mediaThumb, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}>
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>VIDEO</Text>
                </View>
              ) : (
                <Image source={{ uri: asset.uri }} style={styles.mediaThumb} accessibilityLabel="Selected photo preview" />
              )}
              <View style={styles.mediaDetails}>
                <Text numberOfLines={1} style={[styles.draftMeta, { color: colors.textPrimary }]}>
                  {asset.fileName ?? (asset.type === 'video' ? 'Selected video' : 'Selected photo')}
                </Text>
                <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>
                  {asset.type === 'video' ? 'Video' : 'Image'} · {asset.width} × {asset.height}
                </Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Remove selected media" disabled={busy}
                onPress={() => removeSelectedMedia(asset.uri)}
                style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
                <Text style={[styles.chipText, { color: colors.danger }]}>Remove</Text>
              </Pressable>
            </View>
          ))}
          <Text style={[styles.draftMeta, { color: colors.warning }]}>
            These files are not attached to a saved draft or post. Remove them before saving text-only content; uploads remain provider-gated.
          </Text>
        </View>
      ) : null}
      <TextInput
        accessibilityLabel="Content body"
        editable={!busy}
        maxLength={mode === 'story' ? 200 : 2000}
        multiline
        onChangeText={setBody}
        placeholder={mode === 'post' ? 'What do you want to share?' : 'Add a story caption'}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          styles.bodyInput,
          { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
        ]}
        value={body}
      />
      <View style={styles.row}>
        {(['public', 'followers', 'private'] as const).map((option) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: visibility === option }}
            disabled={busy}
            key={option}
            onPress={() => setVisibility(option)}
            style={[
              styles.chip,
              {
                borderColor: visibility === option ? colors.focus : colors.hairline,
                backgroundColor: visibility === option ? colors.surfaceMuted : colors.surface,
              },
            ]}
          >
            <Text style={[styles.chipText, { color: colors.textPrimary }]}>
              {option === 'public' ? 'Public' : option === 'followers' ? 'Followers' : 'Private'}
            </Text>
          </Pressable>
        ))}
      </View>
      {mode === 'post' ? (
        <TextInput
          accessibilityLabel="Community ID"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy}
          onChangeText={setGroupId}
          placeholder="Community ID (optional)"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
          ]}
          value={groupId}
        />
      ) : null}
      <TextInput
        accessibilityLabel="Media IDs"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        onChangeText={setMediaIdsText}
        placeholder="Ready media IDs (optional)"
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted },
        ]}
        value={mediaIdsText}
      />
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: previewOpen }}
          disabled={busy}
          onPress={() => setPreviewOpen((open) => !open)}
          style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
        >
          <Text style={[styles.chipText, { color: colors.textPrimary }]}>{previewOpen ? 'Hide preview' : 'Preview'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={!actionAvailability.canPublish}
          onPress={() => void submit('publish')}
          style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}
        >
          <Text style={[styles.primaryText, { color: colors.canvas }]}>{editingDraftId !== null ? 'Publish draft' : 'Publish'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={!actionAvailability.canSaveDraft}
          onPress={() => void submit('draft')}
          style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
        >
          <Text style={[styles.chipText, { color: colors.textPrimary }]}>{editingDraftId !== null ? 'Update draft' : 'Save draft'}</Text>
        </Pressable>
        {editingDraftId !== null ? (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => { resetComposer(); setMessage('Stopped editing draft.'); }}
            style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
          >
            <Text style={[styles.chipText, { color: colors.textPrimary }]}>Cancel edit</Text>
          </Pressable>
        ) : null}
      </View>
      {previewOpen ? (
        <View style={[styles.previewCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          {(() => {
            const preview = createPreviewSummary({ mode, body, visibility, groupId, mediaIds: parseMediaIds(mediaIdsText) });
            return (
              <>
                <Text accessibilityRole="header" style={[styles.draftMeta, { color: colors.textSecondary }]}>{preview.kind}</Text>
                <Text style={[styles.draftBody, { color: colors.textPrimary }]}>{preview.body}</Text>
                <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>{preview.visibility} · {preview.media}</Text>
                <Text style={[styles.draftMeta, { color: colors.textSecondary }]}>{MEDIA_GATE_NOTE}</Text>
              </>
            );
          })()}
        </View>
      ) : null}
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.message, { color: colors.textSecondary }]}>
          {message}
        </Text>
      ) : null}
      <SectionHeading title="Drafts" />
      {draftsError !== null ? (
        <ScreenState kind="error" title="Drafts unavailable" description={draftsError} onRetry={() => void loadDrafts()} />
      ) : null}
      {draftsError === null && drafts.length === 0 ? (
        <Card
          title="No drafts yet"
          description="Saved posts and stories appear here until you publish or discard them."
          badge="Empty"
        />
      ) : null}
      {drafts.map((draft) => (
        <View
          key={draft.id}
          style={[styles.draftCard, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
        >
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.draftBody, { color: colors.textPrimary }]}>
            {draft.body}
          </Text>
          <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.draftMeta, { color: colors.textSecondary }]}>
            {draft.kind === 'story' ? 'Story draft' : 'Post draft'} · {draft.visibility}
          </Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => editDraft(draft)}
              style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.chipText, { color: colors.textPrimary }]}>Edit</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy || !ugcPolicy?.enabled || !ugcPolicy.accepted}
              onPress={() => void publishDraft(draft.id)}
              style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.chipText, { color: colors.textPrimary }]}>Publish</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void discardDraft(draft.id)}
              style={[styles.secondary, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
            >
              <Text style={[styles.chipText, { color: colors.danger }]}>Discard</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  chip: { minHeight: 40, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: space.md, justifyContent: 'center' },
  chipText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  input: { minHeight: 44, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  bodyInput: { minHeight: 120, textAlignVertical: 'top' },
  selectedMediaRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.xs },
  mediaThumb: { width: 64, height: 64, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  mediaDetails: { flex: 1, minWidth: 0 },
  primary: { minHeight: 44, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center', alignItems: 'center' },
  primaryText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '700' },
  secondary: { minHeight: 44, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center' },
  message: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  draftCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  draftBody: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  draftMeta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  previewCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
});

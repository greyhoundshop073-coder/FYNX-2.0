import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from './Card';
import { ScreenHeader } from './ScreenHeader';
import { useTheme } from '../theme/ThemeProvider';
import { CommunityAdminPanel, InvitationsPanel } from './ContentManagementSurfaces';
import { identityTokenStore } from '../security/identity-token-store';
import {
  addPostComment,
  createContentGroup,
  discoverContentGroups,
  getContentPost,
  getContentStory,
  joinContentGroup,
  leaveContentGroup,
  listMyContentGroups,
  listPostComments,
  listContentStories,
  reactToStory,
  removePostReaction,
  replyToStory,
  reportContent,
  saveContentPost,
  setPostReaction,
  shareContentPost,
  unsaveContentPost,
  viewContentStory,
  type ContentComment,
  type ContentGroup,
  type ContentPost,
  type ContentStory,
  type GroupJoinPolicy,
  type GroupVisibility,
} from '../api/content';

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/** Full post detail with reactions, comments, saving, sharing and reporting. */
export function PostDetailPanel({ postId, onBack }: { readonly postId: string; readonly onBack: () => void }) {
  const { colors } = useTheme();
  const [post, setPost] = useState<ContentPost | null>(null);
  const [comments, setComments] = useState<readonly ContentComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [postLoadError, setPostLoadError] = useState<string | null>(null);
  const [commentsLoadError, setCommentsLoadError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<'spam' | 'harassment' | 'hate' | 'sexual' | 'violence' | 'misinformation' | 'other'>('other');
  const [reportDetails, setReportDetails] = useState('');

  const load = useCallback(async (): Promise<void> => {
    setMessage(null);
    setPostLoadError(null);
    setCommentsLoadError(null);
    setPost(null);
    setComments([]);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      const [postResult, commentsResult] = await Promise.allSettled([
        getContentPost(token, postId),
        listPostComments(token, postId, { limit: 50 }),
      ]);
      if (postResult.status === 'fulfilled') setPost(postResult.value);
      else setPostLoadError(errorMessage(postResult.reason, 'FYNX could not load this post.'));
      if (commentsResult.status === 'fulfilled') setComments(commentsResult.value.items);
      else setCommentsLoadError(errorMessage(commentsResult.reason, 'Comments are unavailable.'));
    } catch (error) {
      const failure = errorMessage(error, 'FYNX could not load this post.');
      setPostLoadError(failure);
      setCommentsLoadError(failure);
    }
  }, [postId]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (action: (token: string) => Promise<unknown>, success?: string): Promise<boolean> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await action(token);
      await load();
      if (success !== undefined) setMessage(success);
      return true;
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not complete that action.'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const sharePost = async (): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      const result = await Share.share({
        message: `${post?.body ?? ''}${post?.author?.username ? `\n\n@${post.author.username} on FYNX` : '\n\nShared from FYNX'}`.trim(),
      });
      if (result.action === Share.sharedAction && post !== null) {
        await shareContentPost(token, post.id);
        await load();
        setMessage('Post shared.');
      }
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not share this post.'));
    } finally {
      setBusy(false);
    }
  };

  const submitReport = async (): Promise<void> => {
    if (post === null) return;
    const submitted = await run((token) => reportContent(token, {
      targetKind: 'post',
      targetId: post.id,
      reason: reportReason,
      ...(reportDetails.trim() ? { details: reportDetails.trim() } : {}),
    }), 'Post reported to moderation.');
    if (submitted) {
      setReportOpen(false);
      setReportDetails('');
    }
  };

  const addComment = async (): Promise<void> => {
    if (commentBody.trim().length === 0) return;
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await addPostComment(token, postId, commentBody.trim());
      setCommentBody('');
      await load();
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not add your comment.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.panel, { backgroundColor: colors.canvas }]}>
      <ScreenHeader title="Post" subtitle="Post details and conversation" onBack={onBack} backLabel="Feed" />
      {post === null && postLoadError === null ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>Loading post…</Text>
      ) : null}
      {post === null && postLoadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{postLoadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading post" onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {post !== null ? (
        <View style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.author?.displayName ?? 'FYNX member'}{post.author?.username ? ` · @${post.author.username}` : ''}
          </Text>
          <Text accessibilityRole="header" style={[styles.body, { color: colors.textPrimary }]}>{post.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.reactionCount} reactions · {post.commentCount} comments · {post.shareCount} shares · {post.visibility}
          </Text>
          {post.mediaIds.length > 0 ? (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {post.mediaIds.length} attached media item{post.mediaIds.length === 1 ? '' : 's'}
            </Text>
          ) : null}
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void run(
                (token) => post.viewerReaction === null
                  ? setPostReaction(token, post.id, 'like')
                  : removePostReaction(token, post.id),
              )}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                {post.viewerReaction === null ? 'Like' : 'Unlike'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void run(
                (token) => post.viewerSaved ? unsaveContentPost(token, post.id) : saveContentPost(token, post.id),
              )}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                {post.viewerSaved ? 'Saved' : 'Save'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void sharePost()}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Share</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => setReportOpen((value) => !value)}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.danger }]}>Report</Text>
            </Pressable>
          </View>
          {reportOpen ? (
            <View style={styles.section}>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Choose a report reason</Text>
              <View style={styles.row}>
                {(['spam', 'harassment', 'hate', 'sexual', 'violence', 'misinformation', 'other'] as const).map((reason) => (
                  <Pressable
                    key={reason}
                    accessibilityRole="button"
                    accessibilityState={{ selected: reportReason === reason }}
                    onPress={() => setReportReason(reason)}
                    style={[styles.button, { borderColor: colors.hairline, backgroundColor: reportReason === reason ? colors.surfaceMuted : colors.surface }]}
                  >
                    <Text style={[styles.buttonText, { color: colors.textPrimary }]}>{reason}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                accessibilityLabel="Optional report details"
                editable={!busy}
                maxLength={500}
                multiline
                onChangeText={setReportDetails}
                placeholder="Add details (optional)"
                placeholderTextColor={colors.textSecondary}
                style={[styles.input, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surface }]}
                value={reportDetails}
              />
              <Pressable accessibilityRole="button" disabled={busy} onPress={() => void submitReport()} style={[styles.primary, { backgroundColor: colors.accent }]}>
                <Text style={[styles.buttonText, { color: colors.canvas }]}>Submit report</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      {post === null && message !== null ? (
        <Pressable accessibilityRole="button" onPress={() => void load()} style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
          <Text style={[styles.buttonText, { color: colors.accent }]}>Retry loading post</Text>
        </Pressable>
      ) : null}
      {post !== null ? (
      <>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Comments</Text>
      {commentsLoadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{commentsLoadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading comments" onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry comments</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Add a comment"
          editable={!busy}
          maxLength={500}
          onChangeText={setCommentBody}
          placeholder="Add a comment"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, styles.flex, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surface }]}
          value={commentBody}
        />
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void addComment()}
          style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: colors.canvas }]}>Send</Text>
        </Pressable>
      </View>
      {comments.length === 0 && commentsLoadError === null ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>No comments yet</Text>
      ) : null}
      {comments.map((comment) => (
        <View key={comment.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {comment.author?.displayName ?? 'FYNX member'}{comment.author?.username ? ` · @${comment.author.username}` : ''}
          </Text>
          <Text style={[styles.bodySmall, { color: colors.textPrimary }]}>{comment.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {new Date(comment.createdAt).toLocaleString()}
          </Text>
        </View>
      ))}
      </>
      ) : null}
    </View>
  );
}

/** Stories tray with an inline 24-hour story viewer and interaction actions. */
export function StoriesStrip({
  onOpenCreate,
  openStoryId = null,
  onOpenHandled,
}: {
  readonly onOpenCreate: () => void;
  readonly openStoryId?: string | null;
  readonly onOpenHandled?: () => void;
}) {
  const { colors } = useTheme();
  const [stories, setStories] = useState<readonly ContentStory[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [reply, setReply] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setStories([]);
        setLoadError('Sign in to view Stories.');
        return;
      }
      const page = await listContentStories(token, { limit: 30 });
      setStories(page.items);
    } catch (error) {
      setStories([]);
      setSelectedIndex(null);
      setLoadError(errorMessage(error, 'Stories unavailable.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openStory = async (index: number): Promise<void> => {
    const story = stories[index];
    if (story === undefined) return;
    setReply('');
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await viewContentStory(token, story.id);
      setSelectedIndex(index);
    } catch (error) {
      setSelectedIndex(null);
      setMessage(errorMessage(error, 'FYNX could not open this story. Refresh and try again.'));
      await load();
    }
  };

  const act = async (action: (token: string) => Promise<unknown>, success: string): Promise<void> => {
    setBusy(true);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await action(token);
      await load();
      setMessage(success);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not complete that story action.'));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (openStoryId === null || loading || loadError !== null) return;
    let cancelled = false;
    const openTargetStory = async (): Promise<void> => {
      try {
        const token = await identityTokenStore.read();
        if (token === null) throw new Error('Please sign in again.');
        const story = await getContentStory(token, openStoryId);
        await viewContentStory(token, openStoryId);
        if (cancelled) return;
        setStories((current) => [story, ...current.filter((item) => item.id !== story.id)]);
        setSelectedIndex(0);
        setReply('');
        setMessage(null);
      } catch (error) {
        if (!cancelled) {
          setSelectedIndex(null);
          setMessage(errorMessage(error, 'This Story is no longer available to your account.'));
        }
      } finally {
        if (!cancelled) onOpenHandled?.();
      }
    };
    void openTargetStory();
    return () => { cancelled = true; };
  }, [openStoryId, loading, loadError, onOpenHandled]);

  const selected = selectedIndex !== null ? stories[selectedIndex] ?? null : null;

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storyRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Create your story" onPress={onOpenCreate} style={styles.storyItem}>
          <View style={[styles.storyRing, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[styles.storyPlus, { color: colors.textPrimary }]}>+</Text>
          </View>
          <Text style={[styles.storyLabel, { color: colors.textPrimary }]}>My Story</Text>
        </Pressable>
        {stories.length === 0 ? (
          <View style={[styles.storyEmpty, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text accessibilityRole={loadError === null ? 'text' : 'alert'} style={[styles.storyLabel, { color: colors.textSecondary }]}>
              {loading ? 'Loading Stories…' : loadError ?? 'No stories yet'}
            </Text>
            {!loading && loadError !== null ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Retry loading Stories" onPress={() => void load()} disabled={busy}>
                <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {stories.map((story, index) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open story by ${story.author?.displayName ?? 'FYNX member'}`}
            key={story.id}
            onPress={() => void openStory(index)}
            style={styles.storyItem}
          >
            <View style={[styles.storyRing, { borderColor: story.viewerViewed ? colors.hairline : colors.accent, backgroundColor: colors.surface }]}>
              <Text style={[styles.storyInitial, { color: colors.textPrimary }]}>
                {(story.author?.displayName ?? 'F').trim().slice(0, 1).toUpperCase() || 'F'}
              </Text>
            </View>
            <Text numberOfLines={1} style={[styles.storyLabel, { color: colors.textPrimary }]}>{story.author?.displayName ?? 'Story'}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {!loading && loadError !== null && stories.length > 0 ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{loadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry refreshing Stories" onPress={() => void load()} disabled={busy}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {selected !== null && selectedIndex !== null ? (
        <View style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>
              {selected.author?.displayName ?? 'FYNX member'}
              {selected.author?.username ? ` · @${selected.author.username}` : ''}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => setSelectedIndex(null)}>
              <Text style={[styles.buttonText, { color: colors.accent }]}>Close</Text>
            </Pressable>
          </View>
          <Text style={[styles.body, { color: colors.textPrimary }]}>{selected.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {selected.viewCount} views · {selected.replyCount} replies · {selected.reactionCount} reactions · expires {new Date(selected.expiresAt).toLocaleString()}
          </Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void act((token) => reactToStory(token, selected.id, 'like'), 'Reacted to story.')}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Like / react</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                if (reply.trim().length === 0) {
                  setMessage('Write a reply first.');
                  return;
                }
                void act((token) => replyToStory(token, selected.id, reply.trim()), 'Reply sent.');
              }}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Send reply</Text>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel="Reply to story"
            editable={!busy}
            maxLength={500}
            onChangeText={setReply}
            placeholder="Reply to this story"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
            value={reply}
          />
          <View style={styles.rowBetween}>
            {selectedIndex > 0 ? (
              <Pressable accessibilityRole="button" onPress={() => { setSelectedIndex(selectedIndex - 1); void openStory(selectedIndex - 1); }}>
                <Text style={[styles.buttonText, { color: colors.accent }]}>Previous story</Text>
              </Pressable>
            ) : <View />}
            {selectedIndex < stories.length - 1 ? (
              <Pressable accessibilityRole="button" onPress={() => { setSelectedIndex(selectedIndex + 1); void openStory(selectedIndex + 1); }}>
                <Text style={[styles.buttonText, { color: colors.accent }]}>Next story</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
      {message !== null && (selected !== null || stories.length > 0) ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
    </>
  );
}

/** Communities discovery, membership and creation panel. */
export function CommunitiesPanel({
  openGroupId = null,
  onOpenHandled,
}: {
  readonly openGroupId?: string | null;
  readonly onOpenHandled?: () => void;
} = {}) {
  const { colors } = useTheme();
  const [groups, setGroups] = useState<readonly ContentGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<ContentGroup | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [groupsLoaded, setGroupsLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<GroupVisibility>('public');
  const [joinPolicy, setJoinPolicy] = useState<GroupJoinPolicy>('open');

  const load = useCallback(async (): Promise<void> => {
    setLoadError(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        setGroups([]);
        setLoadError('Please sign in again to load communities.');
        return;
      }
      const [discovered, mine] = await Promise.all([
        discoverContentGroups(token, { limit: 30 }),
        listMyContentGroups(token, { limit: 50 }),
      ]);
      const mineIds = new Set(mine.items.map((group) => group.id));
      const merged = new Map<string, ContentGroup>();
      for (const group of discovered.items) merged.set(group.id, group);
      for (const group of mine.items) merged.set(group.id, { ...group, viewerStatus: group.viewerStatus ?? 'member', viewerRole: group.viewerRole ?? (mineIds.has(group.id) ? 'owner' : null) });
      setGroups([...merged.values()]);
      setGroupsLoaded(true);
      setMessage(null);
    } catch (error) {
      setGroups([]);
      setLoadError(errorMessage(error, 'Communities are unavailable right now.'));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (openGroupId === null || !groupsLoaded) return;
    const group = groups.find((item) => item.id === openGroupId);
    if (group !== undefined) setSelectedGroup(group);
    onOpenHandled?.();
  }, [openGroupId, groupsLoaded, groups, onOpenHandled]);

  const act = async (action: (token: string) => Promise<unknown>, success: string): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await action(token);
      await load();
      setMessage(success);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not complete that community action.'));
    } finally {
      setBusy(false);
    }
  };

  const create = async (): Promise<void> => {
    if (name.trim().length === 0 || description.trim().length === 0) {
      setMessage('Add a community name and description.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await createContentGroup(token, {
        name: name.trim(),
        description: description.trim(),
        visibility,
        joinPolicy,
      });
      setName('');
      setDescription('');
      setShowCreate(false);
      await load();
      setMessage('Community created.');
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not create that community.'));
    } finally {
      setBusy(false);
    }
  };

  if (selectedGroup !== null) {
    return <CommunityAdminPanel group={selectedGroup} onBack={() => setSelectedGroup(null)} />;
  }

  return (
    <View style={styles.section}>
      <View style={styles.rowBetween}>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>Communities & Groups</Text>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => setShowCreate((value) => !value)}>
          <Text style={[styles.buttonText, { color: colors.accent }]}>{showCreate ? 'Cancel' : 'Create community'}</Text>
        </Pressable>
      </View>
      {loadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{loadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading communities" disabled={busy} onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {showCreate ? (
        <View style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <TextInput
            accessibilityLabel="Community name"
            editable={!busy}
            maxLength={80}
            onChangeText={setName}
            placeholder="Community name"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
            value={name}
          />
          <TextInput
            accessibilityLabel="Community description"
            editable={!busy}
            maxLength={400}
            multiline
            onChangeText={setDescription}
            placeholder="Describe what members share here"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, styles.multiline, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surfaceMuted }]}
            value={description}
          />
          <View style={styles.row}>
            {(['public', 'private'] as const).map((option) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: visibility === option }}
                disabled={busy}
                key={option}
                onPress={() => setVisibility(option)}
                style={[styles.button, { borderColor: colors.hairline, backgroundColor: visibility === option ? colors.surfaceMuted : colors.surface }]}
              >
                <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  {option === 'public' ? 'Public' : 'Private'}
                </Text>
              </Pressable>
            ))}
            {(['open', 'request'] as const).map((option) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: joinPolicy === option }}
                disabled={busy}
                key={option}
                onPress={() => setJoinPolicy(option)}
                style={[styles.button, { borderColor: colors.hairline, backgroundColor: joinPolicy === option ? colors.surfaceMuted : colors.surface }]}
              >
                <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  {option === 'open' ? 'Open join' : 'Request to join'}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void create()}
            style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}
          >
            <Text style={[styles.buttonText, { color: colors.canvas }]}>Create community</Text>
          </Pressable>
        </View>
      ) : null}
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      <InvitationsPanel onChanged={() => void load()} />
      {groups.length === 0 && message === null ? (
        <Card title="No communities yet" description="Create the first community or join a public group when one is available." badge="Empty" />
      ) : null}
      {groups.map((group) => {
        const joined = group.viewerStatus === 'active' || group.viewerStatus === 'member' || group.viewerRole !== null;
        return (
          <View key={group.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>{group.name}</Text>
            <Text style={[styles.bodySmall, { color: colors.textSecondary }]}>{group.description}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {group.memberCount} members · {group.visibility} · {group.joinPolicy === 'open' ? 'open to join' : 'request to join'}
            </Text>
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={() => void (
                  joined
                    ? act((token) => leaveContentGroup(token, group.id), 'Left community.')
                    : act((token) => joinContentGroup(token, group.id), group.joinPolicy === 'request' ? 'Join request sent.' : 'Joined community.')
                )}
                style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
              >
                <Text style={[styles.buttonText, { color: joined ? colors.danger : colors.textPrimary }]}>
                  {joined ? 'Leave' : group.joinPolicy === 'request' ? 'Request to join' : 'Join'}
                </Text>
              </Pressable>
              {group.viewerRole === 'owner' || group.viewerRole === 'moderator' ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Manage ${group.name}`}
                  disabled={busy}
                  onPress={() => setSelectedGroup(group)}
                  style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
                >
                  <Text style={[styles.buttonText, { color: colors.accent }]}>Manage</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, padding: space.lg, gap: space.md },
  section: { gap: space.sm },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  flex: { flex: 1 },
  heading: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '700' },
  body: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  bodySmall: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  meta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  input: { minHeight: 44, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  button: { minHeight: 44, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center' },
  primary: { minHeight: 44, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
  storyRow: { alignItems: 'center', gap: space.md, paddingRight: space.sm },
  storyItem: { width: 60, alignItems: 'center', gap: space.xxs },
  storyRing: { width: 48, height: 48, borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  storyPlus: { fontSize: 28, lineHeight: 32, fontWeight: '400' },
  storyInitial: { fontSize: typography.label.fontSize, fontWeight: '700' },
  storyLabel: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  storyEmpty: { minHeight: 48, maxWidth: 180, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.sm, justifyContent: 'center' },
});

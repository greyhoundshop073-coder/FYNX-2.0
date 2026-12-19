import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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

  const load = useCallback(async (): Promise<void> => {
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      const [nextPost, page] = await Promise.all([
        getContentPost(token, postId),
        listPostComments(token, postId, { limit: 50 }),
      ]);
      setPost(nextPost);
      setComments(page.items);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not load this post.'));
    }
  }, [postId]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (action: (token: string) => Promise<unknown>, success?: string): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await action(token);
      await load();
      if (success !== undefined) setMessage(success);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not complete that action.'));
    } finally {
      setBusy(false);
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
      {post === null && message === null ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>Loading post…</Text>
      ) : null}
      {post !== null ? (
        <View style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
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
              onPress={() => void run((token) => shareContentPost(token, post.id), 'Share recorded.')}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Share</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void run(
                (token) => reportContent(token, { targetKind: 'post', targetId: post.id, reason: 'spam' }),
                'Post reported to moderation.',
              )}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.danger }]}>Report</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Comments</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Add a comment"
          editable={!busy}
          maxLength={1000}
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
      {comments.length === 0 ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>No comments yet</Text>
      ) : null}
      {comments.map((comment) => (
        <View key={comment.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.bodySmall, { color: colors.textPrimary }]}>{comment.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {new Date(comment.createdAt).toLocaleString()}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Stories tray with an inline 24-hour story viewer and interaction actions. */
export function StoriesStrip({ onOpenCreate }: { readonly onOpenCreate: () => void }) {
  const { colors } = useTheme();
  const [stories, setStories] = useState<readonly ContentStory[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [reply, setReply] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    try {
      const token = await identityTokenStore.read();
      if (token === null) return;
      const page = await listContentStories(token, { limit: 30 });
      setStories(page.items);
      setMessage(null);
    } catch (error) {
      setMessage(errorMessage(error, 'Stories unavailable.'));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openStory = async (index: number): Promise<void> => {
    const story = stories[index];
    if (story === undefined) return;
    setSelectedIndex(index);
    setReply('');
    setMessage(null);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new Error('Please sign in again.');
      await viewContentStory(token, story.id);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not record this story view.'));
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
            <Text style={[styles.storyLabel, { color: colors.textSecondary }]}>
              {message ?? 'No stories yet'}
            </Text>
          </View>
        ) : null}
        {stories.map((story, index) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open story by ${story.authorId}`}
            key={story.id}
            onPress={() => void openStory(index)}
            style={styles.storyItem}
          >
            <View style={[styles.storyRing, { borderColor: story.viewerViewed ? colors.hairline : colors.accent, backgroundColor: colors.surface }]}>
              <Text style={[styles.storyInitial, { color: colors.textPrimary }]}>{story.authorId.slice(0, 1).toUpperCase()}</Text>
            </View>
            <Text numberOfLines={1} style={[styles.storyLabel, { color: colors.textPrimary }]}>Story</Text>
          </Pressable>
        ))}
      </ScrollView>
      {selected !== null && selectedIndex !== null ? (
        <View style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>Story {selected.authorId.slice(0, 8)}</Text>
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
export function CommunitiesPanel() {
  const { colors } = useTheme();
  const [groups, setGroups] = useState<readonly ContentGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<ContentGroup | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<GroupVisibility>('public');
  const [joinPolicy, setJoinPolicy] = useState<GroupJoinPolicy>('open');

  const load = useCallback(async (): Promise<void> => {
    try {
      const token = await identityTokenStore.read();
      if (token === null) return;
      const [discovered, mine] = await Promise.all([
        discoverContentGroups(token, { limit: 30 }),
        listMyContentGroups(token, { limit: 50 }),
      ]);
      const mineIds = new Set(mine.items.map((group) => group.id));
      const merged = new Map<string, ContentGroup>();
      for (const group of discovered.items) merged.set(group.id, group);
      for (const group of mine.items) merged.set(group.id, { ...group, viewerStatus: group.viewerStatus ?? 'member', viewerRole: group.viewerRole ?? (mineIds.has(group.id) ? 'owner' : null) });
      setGroups([...merged.values()]);
      setMessage(null);
    } catch (error) {
      setMessage(errorMessage(error, 'Communities are unavailable right now.'));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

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

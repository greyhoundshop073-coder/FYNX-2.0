import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { maxFontSizeMultiplier, radius, space, typography } from '@fynx/design-tokens';
import { Card } from './Card';
import { ScreenHeader } from './ScreenHeader';
import { useTheme } from '../theme/ThemeProvider';
import { getDiscoverableProfile } from '../api/profiles';
import { identityTokenStore } from '../security/identity-token-store';
import {
  listContentFeed,
  listContentGroupJoinRequests,
  listContentGroupMembers,
  listMyContentInvitations,
  listSavedPosts,
  listTrendingHashtags,
  respondToContentInvitation,
  reviewContentGroupJoinRequest,
  setContentGroupMemberRole,
  setContentGroupMemberStatus,
  unsaveContentPost,
  inviteToContentGroup,
  type ContentGroup,
  type ContentGroupMember,
  type ContentHashtag,
  type ContentInvitation,
  type ContentJoinRequest,
  type ContentPost,
} from '../api/content';

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

async function readToken(): Promise<string> {
  const token = await identityTokenStore.read();
  if (token === null) throw new Error('Please sign in again.');
  return token;
}

function shortId(value: string): string {
  return value.length > 12 ? `${value.slice(0, 8)}…${value.slice(-4)}` : value;
}

/** Pending community invitations for the signed-in member, backed by the content API. */
export function InvitationsPanel({ onChanged }: { readonly onChanged?: () => void }) {
  const { colors } = useTheme();
  const [invitations, setInvitations] = useState<readonly ContentInvitation[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setLoadError(null);
    try {
      const token = await readToken();
      const page = await listMyContentInvitations(token);
      setInvitations(page.items);
    } catch (error) {
      setInvitations([]);
      setLoadError(errorMessage(error, 'FYNX could not load your invitations.'));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const respond = async (invitationId: string, decision: 'accept' | 'decline'): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await readToken();
      await respondToContentInvitation(token, invitationId, decision);
      await load();
      onChanged?.();
      setMessage(decision === 'accept' ? 'Invitation accepted.' : 'Invitation declined.');
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not respond to that invitation.'));
    } finally {
      setBusy(false);
    }
  };

  if (invitations.length === 0 && message === null && loadError === null) return null;
  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Community invitations</Text>
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      {loadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{loadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading invitations" disabled={busy} onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {invitations.map((invitation) => (
        <View key={invitation.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.body, { color: colors.textPrimary }]}>
            {invitation.groupName ?? `Community ${shortId(invitation.groupId)}`}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {invitation.inviter?.displayName ? `Invited by ${invitation.inviter.displayName}` : 'Community invitation'}
            {invitation.createdAt !== undefined ? ` · ${new Date(invitation.createdAt).toLocaleString()}` : ''}
          </Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Accept invitation to ${invitation.groupName ?? invitation.groupId}`}
              disabled={busy}
              onPress={() => void respond(invitation.id, 'accept')}
              style={[styles.primary, { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.buttonText, { color: colors.canvas }]}>Accept</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Decline invitation to ${invitation.groupName ?? invitation.groupId}`}
              disabled={busy}
              onPress={() => void respond(invitation.id, 'decline')}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.danger }]}>Decline</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Community membership, invitation, join-request and role moderation panel. */
export function CommunityAdminPanel({ group, onBack }: { readonly group: ContentGroup; readonly onBack: () => void }) {
  const { colors } = useTheme();
  const [members, setMembers] = useState<readonly ContentGroupMember[]>([]);
  const [requests, setRequests] = useState<readonly ContentJoinRequest[]>([]);
  const [inviteeId, setInviteeId] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canAssignRoles = group.viewerRole === 'owner';

  const load = useCallback(async (): Promise<void> => {
    try {
      const token = await readToken();
      const [memberPage, requestPage] = await Promise.all([
        listContentGroupMembers(token, group.id),
        listContentGroupJoinRequests(token, group.id),
      ]);
      setMembers(memberPage.items);
      setRequests(requestPage.items);
      setLoadError(null);
    } catch (error) {
      setMembers([]);
      setRequests([]);
      setLoadError(errorMessage(error, 'FYNX could not load community management data.'));
    }
  }, [group.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (action: (token: string) => Promise<unknown>, success: string): Promise<boolean> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await readToken();
      await action(token);
      await load();
      setMessage(success);
      return true;
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not complete that community action.'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const invite = async (): Promise<void> => {
    const username = inviteeId.trim().replace(/^@/, '');
    if (username.length === 0) {
      setMessage('Enter the FYNX username to invite.');
      return;
    }
    const invited = await act(async (token) => {
      const profile = await getDiscoverableProfile(token, username);
      if (profile.userId === group.ownerId) throw new Error('The community owner is already a member.');
      await inviteToContentGroup(token, group.id, profile.userId);
    }, `Invitation sent to @${username}.`);
    if (invited) setInviteeId('');
  };

  return (
    <View style={[styles.panel, { backgroundColor: colors.canvas }]}>
      <ScreenHeader title={group.name} subtitle="Members, invitations, requests and roles" onBack={onBack} backLabel="Communities" />
      <Text style={[styles.meta, { color: colors.textSecondary }]}>
        {group.memberCount} members · {group.visibility} · {group.joinPolicy === 'open' ? 'open to join' : group.joinPolicy === 'request' ? 'request to join' : 'invite only'}
      </Text>
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      {loadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{loadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry community management load" disabled={busy} onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry loading management data</Text>
          </Pressable>
        </View>
      ) : null}
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Invite a member</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="FYNX username to invite"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy}
          onChangeText={setInviteeId}
          maxLength={30}
          placeholder="@username"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, styles.flex, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surface }]}
          value={inviteeId}
        />
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void invite()}
          style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: colors.canvas }]}>Invite</Text>
        </Pressable>
      </View>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Join requests</Text>
      {loadError === null && requests.length === 0 ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>No pending join requests.</Text>
      ) : null}
      {requests.map((request) => (
        <View key={request.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.bodySmall, { color: colors.textPrimary }]}>
            {request.profile?.displayName ?? 'FYNX member'}
            {request.profile?.username ? ` · @${request.profile.username}` : ''}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>{new Date(request.createdAt).toLocaleString()}</Text>
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Approve join request from ${request.userId}`}
              disabled={busy}
              onPress={() => void act((token) => reviewContentGroupJoinRequest(token, group.id, request.id, 'approve'), 'Join request approved.')}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Approve</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Reject join request from ${request.userId}`}
              disabled={busy}
              onPress={() => void act((token) => reviewContentGroupJoinRequest(token, group.id, request.id, 'reject'), 'Join request rejected.')}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.danger }]}>Reject</Text>
            </Pressable>
          </View>
        </View>
      ))}
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Members</Text>
      {loadError === null && members.length === 0 ? (
        <Card title="No active members" description="Active community members will appear here." badge="Empty" />
      ) : null}
      {members.map((member) => (
        <View key={member.userId} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.bodySmall, { color: colors.textPrimary }]}>
            {member.profile?.displayName ?? 'Community member'}
            {member.profile?.username ? ` · @${member.profile.username}` : ''} · {member.role}
            {member.status === 'banned' ? ' · banned' : ''}
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>Joined {new Date(member.joinedAt).toLocaleDateString()}</Text>
          {member.role !== 'owner' ? (
            <View style={styles.row}>
              {canAssignRoles && member.status === 'active' ? (
                member.role === 'member' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Promote ${member.userId} to moderator`}
                    disabled={busy}
                    onPress={() => void act((token) => setContentGroupMemberRole(token, group.id, member.userId, 'moderator'), 'Member promoted to moderator.')}
                    style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
                  >
                    <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Make moderator</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Change ${member.userId} to member`}
                    disabled={busy}
                    onPress={() => void act((token) => setContentGroupMemberRole(token, group.id, member.userId, 'member'), 'Member changed to ordinary member.')}
                    style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
                  >
                    <Text style={[styles.buttonText, { color: colors.textPrimary }]}>Make member</Text>
                  </Pressable>
                )
              ) : null}
              {(member.role === 'member' || canAssignRoles) ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={member.status === 'banned' ? 'Restore community member' : 'Ban community member'}
                  disabled={busy}
                  onPress={() => void act(
                    (token) => setContentGroupMemberStatus(token, group.id, member.userId, member.status === 'banned' ? 'active' : 'banned'),
                    member.status === 'banned' ? 'Member restored.' : 'Member banned.',
                  )}
                  style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
                >
                  <Text style={[styles.buttonText, { color: member.status === 'banned' ? colors.accent : colors.danger }]}>
                    {member.status === 'banned' ? 'Restore member' : 'Ban'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** Saved posts for the signed-in member. */
export function SavedPostsPanel({ onOpenPost }: { readonly onOpenPost?: (postId: string) => void } = {}) {
  const { colors } = useTheme();
  const [posts, setPosts] = useState<readonly ContentPost[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    setLoadError(null);
    try {
      const token = await readToken();
      const page = await listSavedPosts(token, { limit: 30 });
      setPosts(page.items);
      setMessage(null);
    } catch (error) {
      setPosts([]);
      setLoadError(errorMessage(error, 'FYNX could not load your saved posts.'));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const unsave = async (postId: string): Promise<void> => {
    setBusy(true);
    setMessage(null);
    try {
      const token = await readToken();
      await unsaveContentPost(token, postId);
      await load();
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not remove that saved post.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Saved posts</Text>
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      {loadError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{loadError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading saved posts" disabled={busy} onPress={() => void load()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {posts.length === 0 && message === null && loadError === null ? (
        <Card title="No saved posts yet" description="Posts you save from the feed will appear here." badge="Empty" />
      ) : null}
      {posts.map((post) => (
        <View key={post.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.author?.displayName ?? 'FYNX member'}{post.author?.username ? ` · @${post.author.username}` : ''}
          </Text>
          <Text style={[styles.body, { color: colors.textPrimary }]}>{post.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.reactionCount} reactions · {post.commentCount} comments · {post.shareCount} shares
          </Text>
          {onOpenPost !== undefined ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Open saved post" disabled={busy} onPress={() => onOpenPost(post.id)} style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
              <Text style={[styles.buttonText, { color: colors.accent }]}>Open post</Text>
            </Pressable>
          ) : null}
          {post.hashtags.length > 0 ? (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {post.hashtags.map((tag) => `#${tag}`).join(' ')}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove saved post"
            disabled={busy}
            onPress={() => void unsave(post.id)}
            style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
          >
            <Text style={[styles.buttonText, { color: colors.danger }]}>Remove from saved</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

/** Trending and searched hashtag discovery with matching active posts. */
export function HashtagPanel({ onOpenPost }: { readonly onOpenPost?: (postId: string) => void } = {}) {
  const { colors } = useTheme();
  const [trending, setTrending] = useState<readonly ContentHashtag[]>([]);
  const [trendingError, setTrendingError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [results, setResults] = useState<readonly ContentPost[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadTrending = useCallback(async (): Promise<void> => {
    setTrendingError(null);
    try {
      const token = await readToken();
      const page = await listTrendingHashtags(token, { limit: 10 });
      setTrending(page.items);
    } catch (error) {
      setTrending([]);
      setTrendingError(errorMessage(error, 'FYNX could not load trending hashtags.'));
    }
  }, []);

  useEffect(() => {
    void loadTrending();
  }, [loadTrending]);

  const search = async (rawTag: string): Promise<void> => {
    const tag = rawTag.trim().replace(/^#+/, '');
    if (tag.length === 0) {
      setMessage('Enter a hashtag to search.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const token = await readToken();
      const page = await listContentFeed(token, { hashtag: tag, limit: 30 });
      setActiveTag(tag);
      setResults(page.items);
    } catch (error) {
      setMessage(errorMessage(error, 'FYNX could not search that hashtag.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Hashtags</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="Search hashtags"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy}
          onChangeText={setQuery}
          maxLength={50}
          placeholder="#tag"
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, styles.flex, { borderColor: colors.hairline, color: colors.textPrimary, backgroundColor: colors.surface }]}
          value={query}
        />
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void search(query)}
          style={[styles.primary, { backgroundColor: colors.accent, opacity: busy ? 0.6 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: colors.canvas }]}>Search</Text>
        </Pressable>
      </View>
      {trending.length > 0 ? (
        <View style={styles.row}>
          {trending.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Browse hashtag ${item.hashtag}`}
              disabled={busy}
              key={item.hashtag}
              onPress={() => {
                setQuery(`#${item.hashtag}`);
                void search(item.hashtag);
              }}
              style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={[styles.buttonText, { color: colors.textPrimary }]}>#{item.hashtag} · {item.postCount}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {message !== null ? (
        <Text accessibilityRole="alert" style={[styles.meta, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
      {trendingError !== null ? (
        <View>
          <Text accessibilityRole="alert" style={[styles.meta, { color: colors.danger }]}>{trendingError}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading trending hashtags" disabled={busy} onPress={() => void loadTrending()}>
            <Text style={[styles.buttonText, { color: colors.accent }]}>Retry trending topics</Text>
          </Pressable>
        </View>
      ) : null}
      {activeTag !== null ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          {results.length} active {results.length === 1 ? 'post' : 'posts'} for #{activeTag}
        </Text>
      ) : null}
      {activeTag !== null && results.length === 0 && message === null ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>No public posts found for #{activeTag}.</Text>
      ) : null}
      {results.map((post) => (
        <View key={post.id} style={[styles.card, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.author?.displayName ?? 'FYNX member'}{post.author?.username ? ` · @${post.author.username}` : ''}
          </Text>
          <Text style={[styles.body, { color: colors.textPrimary }]}>{post.body}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {post.reactionCount} reactions · {post.commentCount} comments · {post.shareCount} shares
          </Text>
          {onOpenPost !== undefined ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Open hashtag post" onPress={() => onOpenPost(post.id)} style={[styles.button, { borderColor: colors.hairline, backgroundColor: colors.surfaceMuted }]}>
              <Text style={[styles.buttonText, { color: colors.accent }]}>Open post</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, padding: space.lg, gap: space.md },
  section: { gap: space.sm },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  flex: { flex: 1 },
  heading: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '700' },
  body: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  bodySmall: { fontSize: typography.body.fontSize, lineHeight: typography.body.lineHeight },
  meta: { fontSize: typography.caption.fontSize, lineHeight: typography.caption.lineHeight },
  input: { minHeight: 44, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: typography.body.fontSize },
  button: { minHeight: 44, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center' },
  primary: { minHeight: 44, borderRadius: radius.pill, paddingHorizontal: space.lg, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontSize: typography.label.fontSize, lineHeight: typography.label.lineHeight, fontWeight: '600' },
});

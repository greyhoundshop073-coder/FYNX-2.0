import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { maxFontSizeMultiplier, radius, space } from '@fynx/design-tokens';
import { AssistantEntry } from '../components/AssistantEntry';
import { AssistantOverlay } from '../components/AssistantOverlay';
import { CategoryChip, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
import { getDiscoverableProfile } from '../api/profiles';
import {
  acceptMessageRequest,
  declineMessageRequest,
  listConversationMessages,
  listMessageConversations,
  markConversationRead,
  sendConversationMessage,
  startDirectConversation,
  type DirectMessage,
  type MessageSummary,
} from '../api/messages';
import { identityTokenStore } from '../security/identity-token-store';
import { Screen } from '../shell/Screen';
import { useTheme } from '../theme/ThemeProvider';

type InboxKind = 'chats' | 'groups' | 'communities' | 'orders';
type InboxScope = 'all' | 'unread' | 'archived';

const inboxKinds: ReadonlyArray<{ key: InboxKind; label: string }> = [
  { key: 'chats', label: 'Chats' },
  { key: 'groups', label: 'Groups' },
  { key: 'communities', label: 'Communities' },
  { key: 'orders', label: 'Orders' },
];

const inboxScopes: ReadonlyArray<{ key: InboxScope; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'archived', label: 'Archived' },
];

function clientMessageId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const value = Math.floor(Math.random() * 16);
    return (character === 'x' ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function messageTime(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function friendlyError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'FYNX could not complete that message action. Check your connection and try again.';
}

export function MessagesScreen() {
  const { colors } = useTheme();
  const [kind, setKind] = useState<InboxKind>('chats');
  const [scope, setScope] = useState<InboxScope>('all');
  const [assistantVisible, setAssistantVisible] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [conversations, setConversations] = useState<readonly MessageSummary[]>([]);
  const [selected, setSelected] = useState<MessageSummary | null>(null);
  const [messages, setMessages] = useState<readonly DirectMessage[]>([]);
  const [search, setSearch] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);
  const [recipientUsername, setRecipientUsername] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const savedToken = await identityTokenStore.read();
      if (!savedToken) {
        setToken(null);
        setConversations([]);
        setError('Sign in to view your FYNX conversations.');
        return;
      }
      setToken(savedToken);
      const page = await listMessageConversations(savedToken, { limit: 50 });
      setConversations(page.items);
    } catch (loadError) {
      setError(friendlyError(loadError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadInbox();
  }, [loadInbox]);

  // The backend currently exposes authenticated REST messaging rather than a socket stream.
  // Refresh the inbox quietly while it is visible so new requests and unread counts appear.
  useEffect(() => {
    if (token === null || selected !== null || composeOpen) return undefined;
    let active = true;
    let inFlight = false;
    const refreshInbox = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const page = await listMessageConversations(token, { limit: 50 });
        if (active) setConversations(page.items);
      } catch {
        // Preserve the last successful inbox. Manual pull-to-refresh exposes errors.
      } finally {
        inFlight = false;
      }
    };
    const interval = setInterval(() => { void refreshInbox(); }, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [token, selected, composeOpen]);

  // Keep an open accepted conversation current. A newly received peer message is
  // marked read, then the inbox badge is refreshed without interrupting the composer.
  useEffect(() => {
    if (token === null || selected === null || selected.requestState !== 'accepted') return undefined;
    let active = true;
    let inFlight = false;
    let latestMessageId: string | null = null;
    const conversationId = selected.id;
    const peerUserId = selected.peer.userId;
    const refreshConversation = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const history = await listConversationMessages(token, conversationId, { limit: 100 });
        const nextMessages = [...history.items].reverse();
        const latest = nextMessages[nextMessages.length - 1] ?? null;
        const receivedNewMessage = latest !== null &&
          latest.id !== latestMessageId &&
          latest.senderUserId === peerUserId;
        if (receivedNewMessage) await markConversationRead(token, conversationId);
        const inbox = await listMessageConversations(token, { limit: 50 });
        if (active) {
          latestMessageId = latest?.id ?? null;
          setMessages(nextMessages);
          setConversations(inbox.items);
        }
      } catch {
        // Keep the last message history on transient network failures.
      } finally {
        inFlight = false;
      }
    };
    const interval = setInterval(() => { void refreshConversation(); }, 8000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [token, selected?.id, selected?.requestState, selected?.peer.userId]);

  const filteredConversations = useMemo(() => {
    const normalized = search.trim().replace(/^@/u, '').toLowerCase();
    return conversations.filter((item) => {
      if (scope === 'unread' && item.unreadCount < 1) return false;
      if (scope === 'archived') return false;
      if (!normalized) return true;
      return item.peer.username.toLowerCase().includes(normalized) ||
        item.peer.displayName.toLowerCase().includes(normalized) ||
        (item.lastMessage?.body.toLowerCase().includes(normalized) ?? false);
    });
  }, [conversations, scope, search]);

  const openConversation = useCallback(async (item: MessageSummary) => {
    setSelected(item);
    setComposeOpen(false);
    setError(null);
    setLoadingHistory(true);
    setMessages([]);
    try {
      const activeToken = token ?? await identityTokenStore.read();
      if (!activeToken) throw new Error('Sign in again to open this conversation.');
      setToken(activeToken);
      const page = await listConversationMessages(activeToken, item.id, { limit: 100 });
      setMessages([...page.items].reverse());
      if (item.requestState === 'accepted') {
        await markConversationRead(activeToken, item.id);
        await loadInbox();
      }
    } catch (historyError) {
      setError(friendlyError(historyError));
    } finally {
      setLoadingHistory(false);
    }
  }, [loadInbox, token]);

  const beginConversation = useCallback(async () => {
    setActionBusy(true);
    setError(null);
    try {
      const activeToken = token ?? await identityTokenStore.read();
      if (!activeToken) throw new Error('Sign in to start a conversation.');
      const username = recipientUsername.trim().replace(/^@/u, '');
      const profile = await getDiscoverableProfile(activeToken, username);
      const result = await startDirectConversation(activeToken, {
        recipientUserId: profile.userId,
        body: firstMessage,
        clientMessageId: clientMessageId(),
      });
      setRecipientUsername('');
      setFirstMessage('');
      setComposeOpen(false);
      await loadInbox();
      const refreshed = await listMessageConversations(activeToken, { limit: 50 });
      const item = refreshed.items.find((conversation) => conversation.id === result.conversationId);
      if (item) {
        setToken(activeToken);
        await openConversation(item);
      } else {
        setError('Your message request was accepted by the service, but the conversation could not be refreshed. Pull to refresh your inbox.');
      }
    } catch (startError) {
      setError(friendlyError(startError));
    } finally {
      setActionBusy(false);
    }
  }, [firstMessage, loadInbox, openConversation, recipientUsername, token]);

  const sendReply = useCallback(async () => {
    if (!selected || !reply.trim()) return;
    setSending(true);
    setError(null);
    try {
      const activeToken = token ?? await identityTokenStore.read();
      if (!activeToken) throw new Error('Sign in again to send a message.');
      await sendConversationMessage(activeToken, selected.id, {
        body: reply,
        clientMessageId: clientMessageId(),
      });
      setReply('');
      const page = await listConversationMessages(activeToken, selected.id, { limit: 100 });
      setMessages([...page.items].reverse());
      await markConversationRead(activeToken, selected.id);
      await loadInbox();
    } catch (sendError) {
      setError(friendlyError(sendError));
    } finally {
      setSending(false);
    }
  }, [loadInbox, reply, selected, token]);

  const acceptRequest = useCallback(async () => {
    if (!selected) return;
    setActionBusy(true);
    setError(null);
    try {
      const activeToken = token ?? await identityTokenStore.read();
      if (!activeToken) throw new Error('Sign in again to accept this request.');
      await acceptMessageRequest(activeToken, selected.id);
      const accepted = { ...selected, requestState: 'accepted' as const };
      setSelected(accepted);
      await markConversationRead(activeToken, selected.id);
      const page = await listConversationMessages(activeToken, selected.id, { limit: 100 });
      setMessages([...page.items].reverse());
      await loadInbox();
    } catch (acceptError) {
      setError(friendlyError(acceptError));
    } finally {
      setActionBusy(false);
    }
  }, [loadInbox, selected, token]);

  const declineRequest = useCallback(async () => {
    if (!selected) return;
    setActionBusy(true);
    setError(null);
    try {
      const activeToken = token ?? await identityTokenStore.read();
      if (!activeToken) throw new Error('Sign in again to decline this request.');
      await declineMessageRequest(activeToken, selected.id);
      setSelected(null);
      setMessages([]);
      await loadInbox();
    } catch (declineError) {
      setError(friendlyError(declineError));
    } finally {
      setActionBusy(false);
    }
  }, [loadInbox, selected, token]);

  const headerAction = selected === null ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={composeOpen ? 'Close new message' : 'Compose new message'}
      onPress={() => {
        setComposeOpen((visible) => !visible);
        setError(null);
      }}
      style={({ pressed }) => [
        styles.composeButton,
        { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[styles.composeGlyph, { color: colors.textPrimary }]}>{composeOpen ? '×' : '+'}</Text>
    </Pressable>
  ) : undefined;

  if (selected !== null) {
    const incoming = selected.requestState === 'incoming';
    const outgoing = selected.requestState === 'outgoing';
    return (
      <Screen
        title={selected.peer.displayName}
        subtitle={'@' + selected.peer.username}
        onBack={() => {
          setSelected(null);
          setMessages([]);
          setError(null);
          void loadInbox();
        }}
        backLabel="Messages"
      >
        {error !== null ? (
          <Text accessibilityRole="alert" style={[styles.error, { color: colors.warning }]}>{error}</Text>
        ) : null}
        {incoming ? (
          <View style={[styles.requestNotice, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>Message request</Text>
            <Text style={[styles.noticeBody, { color: colors.textSecondary }]}>
              Accept this request before replying. You can decline it without opening future messages from this account.
            </Text>
            <View style={styles.actionRow}>
              <ActionButton label="Decline" disabled={actionBusy} secondary onPress={() => void declineRequest()} />
              <ActionButton label="Accept request" disabled={actionBusy} onPress={() => void acceptRequest()} />
            </View>
          </View>
        ) : outgoing ? (
          <View style={[styles.requestNotice, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>Message request sent</Text>
            <Text style={[styles.noticeBody, { color: colors.textSecondary }]}>
              You can send one introductory message. Additional messages are available after the recipient accepts.
            </Text>
          </View>
        ) : null}

        {loadingHistory ? (
          <View style={styles.loading}><ActivityIndicator color={colors.accent} /><Text style={[styles.muted, { color: colors.textSecondary }]}>Loading messages…</Text></View>
        ) : messages.length === 0 ? (
          <EmptyCollectionState title="No messages yet" description="Your messages will appear here after they are sent or received." />
        ) : (
          <View style={styles.messageList}>
            {messages.map((item) => {
              const own = item.senderUserId !== selected.peer.userId;
              return (
                <View key={item.id} style={[styles.messageBubble, own ? styles.ownBubble : styles.peerBubble, {
                  backgroundColor: own ? colors.surfaceMuted : colors.surface,
                  borderColor: colors.hairline,
                  alignSelf: own ? 'flex-end' : 'flex-start',
                }]}>
                  <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[styles.messageBody, { color: colors.textPrimary }]}>{item.body}</Text>
                  <Text style={[styles.messageTime, { color: colors.textSecondary }]}>{messageTime(item.createdAt)}</Text>
                </View>
              );
            })}
          </View>
        )}

        {error === null && !incoming && !outgoing && (
          <View style={[styles.replyBox, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
            <TextInput
              accessibilityLabel="Write a message"
              editable={!sending}
              multiline
              maxLength={4000}
              value={reply}
              onChangeText={setReply}
              placeholder="Write a message…"
              placeholderTextColor={colors.textSecondary}
              style={[styles.replyInput, { color: colors.textPrimary }]}
            />
            <ActionButton label={sending ? 'Sending…' : 'Send'} disabled={sending || !reply.trim()} onPress={() => void sendReply()} />
          </View>
        )}
      </Screen>
    );
  }

  return (
    <Screen
      title="Messages"
      subtitle="Private conversations and message requests"
      headerAction={headerAction}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
        setRefreshing(true);
        void loadInbox();
      }} tintColor={colors.accent} />}
    >
      {error !== null ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.warning }]}>{error}</Text>
      ) : null}

      {composeOpen ? (
        <View style={[styles.composePanel, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
          <SectionHeading title="New message" />
          <TextInput
            accessibilityLabel="Recipient username"
            autoCapitalize="none"
            autoCorrect={false}
            value={recipientUsername}
            onChangeText={setRecipientUsername}
            placeholder="Enter FYNX username"
            placeholderTextColor={colors.textSecondary}
            style={[styles.composeInput, { color: colors.textPrimary, borderColor: colors.hairline }]}
          />
          <TextInput
            accessibilityLabel="First message"
            multiline
            maxLength={4000}
            value={firstMessage}
            onChangeText={setFirstMessage}
            placeholder="Write your introductory message"
            placeholderTextColor={colors.textSecondary}
            style={[styles.composeInput, styles.composeMessageInput, { color: colors.textPrimary, borderColor: colors.hairline }]}
          />
          <ActionButton
            label={actionBusy ? 'Sending request…' : 'Send message request'}
            disabled={actionBusy || !recipientUsername.trim() || !firstMessage.trim()}
            onPress={() => void beginConversation()}
          />
          <Text style={[styles.helper, { color: colors.textSecondary }]}>
            Username discovery respects the recipient account privacy settings. New conversations begin as a message request.
          </Text>
        </View>
      ) : null}

      <SectionHeading title="Inbox" />
      <TextInput
        accessibilityLabel="Search conversations"
        autoCapitalize="none"
        autoCorrect={false}
        value={search}
        onChangeText={setSearch}
        placeholder="Search conversations"
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        style={[styles.composeInput, styles.searchInput, { color: colors.textPrimary, borderColor: colors.hairline, backgroundColor: colors.surface }]}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {inboxKinds.map((item) => (
          <CategoryChip key={item.key} label={item.label} selected={kind === item.key} onPress={() => {
            setKind(item.key);
            setScope('all');
          }} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {inboxScopes.map((item) => (
          <CategoryChip key={item.key} label={item.label} selected={scope === item.key} onPress={() => setScope(item.key)} />
        ))}
      </ScrollView>

      {kind !== 'chats' ? (
        <EmptyCollectionState
          title={kind === 'groups' ? 'Group conversations are being connected' : kind === 'communities' ? 'Community discussions are not connected yet' : 'Shop conversations are not connected yet'}
          description={kind === 'groups'
            ? 'Direct messaging is now connected. Group conversation creation, members and permissions are the next messaging work package.'
            : kind === 'communities'
              ? 'Community chat will appear after the community messaging and moderation journeys are implemented.'
              : 'Buyer and seller conversations will appear after Marketplace listings and seller workflows are connected.'}
        />
      ) : scope === 'archived' ? (
        <EmptyCollectionState title="Archive is not available yet" description="Conversations are not marked as archived until the archive controls and backend state are implemented." />
      ) : loading ? (
        <View style={styles.loading}><ActivityIndicator color={colors.accent} /><Text style={[styles.muted, { color: colors.textSecondary }]}>Loading your inbox…</Text></View>
      ) : filteredConversations.length === 0 ? (
        <EmptyCollectionState
          title={scope === 'unread' ? 'No unread conversations' : 'No conversations yet'}
          description={scope === 'unread'
            ? 'No conversation currently has an unread message.'
            : 'Start a conversation with a discoverable FYNX username. Incoming message requests will appear here.'}
        />
      ) : (
        <View style={styles.conversationList}>
          {filteredConversations.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={'Open conversation with ' + item.peer.displayName}
              onPress={() => void openConversation(item)}
              style={({ pressed }) => [
                styles.conversation,
                { borderColor: colors.hairline, backgroundColor: colors.surface, opacity: pressed ? 0.76 : 1 },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.surfaceMuted, borderColor: colors.hairline }]}>
                <Text style={[styles.avatarText, { color: colors.textPrimary }]}>{(item.peer.displayName || item.peer.username).slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={styles.conversationCopy}>
                <View style={styles.conversationTop}>
                  <Text numberOfLines={1} style={[styles.peerName, { color: colors.textPrimary }]}>{item.peer.displayName}</Text>
                  <Text style={[styles.messageTime, { color: colors.textSecondary }]}>{messageTime(item.updatedAt)}</Text>
                </View>
                <Text numberOfLines={1} style={[styles.lastMessage, { color: colors.textSecondary }]}>
                  {item.requestState === 'incoming' ? 'Message request · ' : item.requestState === 'outgoing' ? 'Request sent · ' : ''}
                  {item.lastMessage?.body ?? '@' + item.peer.username}
                </Text>
              </View>
              {item.unreadCount > 0 ? (
                <View style={[styles.unreadBadge, { backgroundColor: colors.accent }]}>
                  <Text style={styles.unreadText}>{item.unreadCount > 99 ? '99+' : String(item.unreadCount)}</Text>
                </View>
              ) : null}
            </Pressable>
          ))}
        </View>
      )}

      <AssistantEntry title="FYNX AI Shopping Assistant" description="Need help finding a product or seller?" onPress={() => setAssistantVisible(true)} />
      <AssistantOverlay visible={assistantVisible} onClose={() => setAssistantVisible(false)} />
    </Screen>
  );
}

function ActionButton({
  label,
  disabled,
  secondary = false,
  onPress,
}: {
  readonly label: string;
  readonly disabled: boolean;
  readonly secondary?: boolean;
  readonly onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          backgroundColor: secondary ? colors.surface : colors.accent,
          borderColor: colors.hairline,
          opacity: disabled ? 0.45 : pressed ? 0.78 : 1,
        },
      ]}
    >
      <Text style={[styles.actionText, { color: secondary ? colors.textPrimary : colors.textOnAccent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  composeButton: { width: 40, height: 40, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  composeGlyph: { fontSize: 27, lineHeight: 30, fontWeight: '300' },
  composePanel: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  composeInput: { minHeight: 46, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: 15 },
  composeMessageInput: { minHeight: 88, paddingTop: space.sm, textAlignVertical: 'top' },
  searchInput: { minHeight: 42, paddingVertical: space.xs },
  helper: { fontSize: 12, lineHeight: 18 },
  filters: { alignItems: 'center', gap: space.sm, paddingRight: space.sm },
  loading: { minHeight: 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  muted: { fontSize: 13, lineHeight: 19 },
  error: { fontSize: 13, lineHeight: 19 },
  conversationList: { gap: space.sm },
  conversation: { minHeight: 72, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, paddingVertical: space.sm },
  avatar: { width: 44, height: 44, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700' },
  conversationCopy: { flex: 1, gap: space.xxs },
  conversationTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  peerName: { flex: 1, fontSize: 15, fontWeight: '700' },
  lastMessage: { fontSize: 13, lineHeight: 18 },
  unreadBadge: { minWidth: 22, height: 22, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  unreadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  requestNotice: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.md, gap: space.sm },
  noticeTitle: { fontSize: 15, fontWeight: '700' },
  noticeBody: { fontSize: 13, lineHeight: 19 },
  actionRow: { flexDirection: 'row', gap: space.sm },
  actionButton: { minHeight: 44, minWidth: 96, paddingHorizontal: space.md, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 13, fontWeight: '700' },
  messageList: { gap: space.sm, paddingVertical: space.md },
  messageBubble: { maxWidth: '88%', borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, paddingHorizontal: space.md, paddingVertical: space.sm, gap: 4 },
  ownBubble: { borderTopRightRadius: radius.sm },
  peerBubble: { borderTopLeftRadius: radius.sm },
  messageBody: { fontSize: 14, lineHeight: 21 },
  messageTime: { fontSize: 11 },
  replyBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.sm, gap: space.sm },
  replyInput: { minHeight: 46, maxHeight: 120, fontSize: 15, textAlignVertical: 'top' },
});

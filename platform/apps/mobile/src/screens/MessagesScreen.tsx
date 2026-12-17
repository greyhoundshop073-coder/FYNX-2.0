import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { radius, space } from '@fynx/design-tokens';
import { AssistantEntry } from '../components/AssistantEntry';
import { AssistantOverlay } from '../components/AssistantOverlay';
import { CategoryChip, EmptyCollectionState, SectionHeading } from '../components/DiscoveryFrame';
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

const emptyCopy: Record<InboxKind, { title: string; description: string }> = {
  chats: { title: 'No conversations yet', description: 'Direct conversations will appear here when messaging is connected.' },
  groups: { title: 'No groups yet', description: 'Your group conversations will appear here after you join or create a group.' },
  communities: { title: 'No communities yet', description: 'Community discussions will appear here when community access is available.' },
  orders: { title: 'No shop conversations yet', description: 'Buyer and seller conversations will appear here when real Marketplace orders exist.' },
};

export function MessagesScreen() {
  const { colors } = useTheme();
  const [kind, setKind] = useState<InboxKind>('chats');
  const [scope, setScope] = useState<InboxScope>('all');
  const [assistantVisible, setAssistantVisible] = useState(false);
  const selectedEmpty = scope === 'all'
    ? emptyCopy[kind]
    : scope === 'unread'
      ? { title: 'No unread conversations', description: 'Unread messages will appear here when a real conversation is received.' }
      : { title: 'No archived conversations', description: 'Archived conversations will appear here when you archive a real chat.' };

  return (
    <Screen title="Messages" subtitle="Chats, groups and shop conversations"
      headerAction={
        <View accessible accessibilityRole="button" accessibilityLabel="Compose message is not available yet"
          accessibilityState={{ disabled: true }} style={[styles.composeButton, { borderColor: colors.hairline }]}>
          <View style={[styles.composeSquare, { borderColor: colors.textSecondary }]} />
          <View style={[styles.composePencil, { backgroundColor: colors.textSecondary }]} />
        </View>
      }>
      <View style={[styles.search, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
        <View accessible={false} style={styles.searchGlyph}>
          <View style={[styles.searchLens, { borderColor: colors.textSecondary }]} />
          <View style={[styles.searchHandle, { backgroundColor: colors.textSecondary }]} />
        </View>
        <TextInput
          accessibilityLabel="Search messages and people"
          accessibilityHint="Search is not connected until messaging persistence is available."
          editable={false}
          placeholder="Search messages and people"
          placeholderTextColor={colors.textSecondary}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
      </View>

      <SectionHeading title="Inbox" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {inboxKinds.map((item) => (
          <CategoryChip key={item.key} label={item.label} selected={kind === item.key} onPress={() => setKind(item.key)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {inboxScopes.map((item) => (
          <CategoryChip key={item.key} label={item.label} selected={scope === item.key} onPress={() => setScope(item.key)} />
        ))}
      </ScrollView>

      <SectionHeading title="Active contacts" />
      <EmptyCollectionState
        compact
        title="No active contacts yet"
        description="People appear here only when presence is available and their privacy settings allow it."
      />

      <SectionHeading title={inboxKinds.find((item) => item.key === kind)?.label ?? 'Chats'} />
      <EmptyCollectionState title={selectedEmpty.title} description={selectedEmpty.description} />

      <AssistantEntry title="FYNX AI Shopping Assistant" description="Need help finding a product or seller?" onPress={() => setAssistantVisible(true)} />
      <AssistantOverlay visible={assistantVisible} onClose={() => setAssistantVisible(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md },
  searchGlyph: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  searchLens: { position: 'absolute', top: 1, left: 1, width: 11, height: 11, borderWidth: 1.5, borderRadius: radius.pill },
  searchHandle: { position: 'absolute', right: 1, bottom: 1, width: 7, height: 1.5, borderRadius: radius.pill, transform: [{ rotate: '45deg' }] },
  composeButton: { width: 36, height: 36, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', opacity: 0.55 },
  composeSquare: { width: 13, height: 13, borderWidth: 1.4, borderRadius: 2 },
  composePencil: { position: 'absolute', width: 10, height: 1.6, borderRadius: 1, transform: [{ rotate: '-45deg' }], top: 12, right: 9 },
  searchInput: { minHeight: 44, fontSize: 15, paddingVertical: space.xs },
  filters: { alignItems: 'center', gap: space.sm, paddingRight: space.sm },
});

import React, { memo, useCallback, useState } from "react";
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import fixture from "./assets/feed-performance-fixture.json";

type FeedEntry = {
  id: string;
  kind: "text" | "image" | "mixed";
  author: string;
  text: string;
  mediaLabel: string;
};

const entries = fixture.entries as unknown as FeedEntry[];
const keyExtractor = (item: FeedEntry) => item.id;

const FeedRow = memo(function FeedRow({ item, largeText }: { item: FeedEntry; largeText: boolean }) {
  return (
    <View style={[styles.card, largeText && styles.largeCard]}>
      <View style={styles.topLine}>
        <View style={styles.authorGroup}>
          <View style={[styles.avatar, largeText && styles.largeAvatar]}><Text style={[styles.avatarText, largeText && styles.largeAvatarText]}>{item.author.split(" ").map(part => part[0]).join("").slice(0, 2)}</Text></View>
          <Text numberOfLines={1} style={[styles.author, largeText && styles.largeAuthor]}>{item.author}</Text>
        </View>
        <Text style={[styles.meta, largeText && styles.largeMeta]}>Synthetic · {item.id}</Text>
      </View>
      <Text numberOfLines={2} ellipsizeMode="tail" style={[styles.copy, largeText && styles.largeCopy]}>{item.text}</Text>
      <View style={[styles.mediaSlot, item.kind === "text" ? styles.emptyMedia : styles.filledMedia]}>
        {item.kind !== "text" && <Text style={[styles.mediaText, largeText && styles.largeMediaText]}>{item.mediaLabel}</Text>}
      </View>
      <Text style={[styles.footer, largeText && styles.largeFooter]}>Post preview · {item.kind} content</Text>
    </View>
  );
});

export default function FeedPerformanceLab({ onBack }: { onBack: () => void }) {
  const [largeText, setLargeText] = useState(false);
  const { fontScale } = useWindowDimensions();
  const expandedText = largeText || fontScale >= 1.8;
  const renderItem = useCallback(
    ({ item }: { item: FeedEntry }) => <FeedRow item={item} largeText={expandedText} />,
    [expandedText],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to task lab" onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>DEC-025 · POC-PERF-01</Text>
          <Text style={styles.title}>Feed Performance Lab</Text>
          <Text style={styles.subtitle}>300 deterministic synthetic entries · local placeholders only</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={largeText ? "Disable 200 percent text" : "Enable 200 percent text"} onPress={() => setLargeText(value => !value)} style={styles.scaleButton}>
          <Text style={styles.scaleText}>{largeText ? "100%" : "200% text"}</Text>
        </Pressable>
      </View>
      <FlatList
        accessibilityLabel="300-entry synthetic feed"
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={entries}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        getItemLayout={expandedText ? undefined : (_, index) => ({ length: 220, offset: 232 * index, index })}
        ItemSeparatorComponent={Separator}
        ListFooterComponent={<Text style={styles.endNote}>End of synthetic feed · 300 entries</Text>}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f4f6f9" },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, gap: 8, backgroundColor: "#ffffff" },
  back: { alignSelf: "flex-start", minHeight: 40, justifyContent: "center", paddingHorizontal: 12, borderRadius: 8, backgroundColor: "#273750" },
  backText: { color: "#ffffff", fontWeight: "700" },
  headerCopy: { gap: 3 },
  eyebrow: { color: "#586477", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  title: { color: "#182131", fontSize: 23, fontWeight: "800" },
  subtitle: { color: "#3b4658", fontSize: 13 },
  scaleButton: { alignSelf: "flex-start", minHeight: 40, justifyContent: "center", paddingHorizontal: 12, borderWidth: 1, borderColor: "#9aa8ba", borderRadius: 8 },
  scaleText: { color: "#182131", fontWeight: "700" },
  list: { flex: 1 },
  listContent: { padding: 12 },
  card: { height: 220, padding: 12, borderRadius: 12, backgroundColor: "#ffffff", justifyContent: "space-between", borderWidth: 1, borderColor: "#e0e5ec" },
  topLine: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  authorGroup: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  avatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#dce3ed", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#34445e", fontSize: 10, fontWeight: "800" },
  author: { color: "#182131", fontSize: 14, fontWeight: "800", flexShrink: 1 },
  largeCard: { height: undefined, minHeight: 280 },
  largeAvatar: { width: 40, height: 40, borderRadius: 20 },
  largeAvatarText: { fontSize: 20 },
  largeAuthor: { fontSize: 28 },
  largeMeta: { fontSize: 20 },
  meta: { color: "#667386", fontSize: 10 },
  copy: { color: "#263347", fontSize: 14, lineHeight: 19 },
  largeCopy: { fontSize: 28, lineHeight: 38 },
  mediaSlot: { height: 72, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  emptyMedia: { backgroundColor: "#f7f8fa" },
  filledMedia: { backgroundColor: "#e8edf4" },
  mediaText: { color: "#52627a", fontSize: 12, fontWeight: "600" },
  largeMediaText: { fontSize: 24 },
  footer: { color: "#68768a", fontSize: 11 },
  largeFooter: { fontSize: 22 },
  separator: { height: 12 },
  endNote: { padding: 16, textAlign: "center", color: "#586477" },
});

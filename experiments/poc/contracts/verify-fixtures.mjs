import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(path, "utf8");
const canonical = read(resolve(here, "phase0-fixtures.json"));
JSON.parse(canonical);

for (const [name, path] of [
  ["Expo", resolve(here, "../mobile/expo/assets/phase0-fixtures.json")],
  ["Flutter", resolve(here, "../mobile/flutter/assets/phase0-fixtures.json")],
]) {
  const candidate = read(path);
  JSON.parse(candidate);
  if (candidate !== canonical) {
    throw new Error(`${name} mobile fixtures drifted from the canonical Phase 0 fixture contract`);
  }
}

const feedCanonical = read(resolve(here, "feed-performance-fixture.json"));
const feed = JSON.parse(feedCanonical);
if (feed.version !== "1.0.0" || feed.entryCount !== 300 || feed.entries?.length !== 300) {
  throw new Error("Canonical feed performance fixture must contain exactly 300 versioned entries");
}
const ids = new Set();
const kinds = new Set();
for (const entry of feed.entries) {
  if (!entry.id || ids.has(entry.id)) throw new Error(`Missing or duplicate feed entry ID: ${entry.id}`);
  ids.add(entry.id);
  kinds.add(entry.kind);
  if (!entry.author || !entry.text || !["text", "image", "mixed"].includes(entry.kind)) {
    throw new Error(`Invalid feed entry contract: ${entry.id}`);
  }
}
if (ids.size !== 300 || kinds.size !== 3) throw new Error("Feed fixture must have unique IDs and all three content kinds");

for (const [name, path] of [
  ["Expo", resolve(here, "../mobile/expo/assets/feed-performance-fixture.json")],
  ["Flutter", resolve(here, "../mobile/flutter/assets/feed-performance-fixture.json")],
]) {
  const candidate = read(path);
  if (candidate !== feedCanonical) throw new Error(`${name} feed fixture drifted from canonical 300-entry workload`);
}

const expoSource = read(resolve(here, "../mobile/expo/FeedPerformanceLab.tsx"));
const flutterSource = read(resolve(here, "../mobile/flutter/lib/feed_performance_lab.dart"));
if (!expoSource.includes("<FlatList") || !expoSource.includes("keyExtractor={keyExtractor}") || !expoSource.includes("memo(function FeedRow")) {
  throw new Error("Expo Feed Performance Lab must use FlatList, stable item keys and memoized rows");
}
if (!flutterSource.includes("ListView.builder") || !flutterSource.includes("ValueKey<String>(entry['id'] as String)") || !flutterSource.includes("itemCount: entries.length")) {
  throw new Error("Flutter Feed Performance Lab must use a lazy builder, stable keys and bounded fixture count");
}

if (!expoSource.includes("getItemLayout={expandedLayout ? undefined") || !expoSource.includes("largeText && styles.largeCard") || !expoSource.includes("largeCopy: { fontSize: 28") || !expoSource.includes("largeAvatarText: { fontSize: 20") || !expoSource.includes("largeAvatar: { width: 40, height: 40") || !expoSource.includes("fontScale >= 1.8") || !expoSource.includes("largeText={largeText}")) {
  throw new Error("Expo 200% text mode must use expanded card geometry, doubled text and disable fixed-row layout metadata");
}
if (!flutterSource.includes("textScaler: TextScaler.linear(_largeText ? 2.0 : 1.0)") || !flutterSource.includes("itemExtent: _largeText ? null : 232")) {
  throw new Error("Flutter 200% text mode must use a real 2x text scaler and variable-height lazy rows");
}

process.stdout.write("PASS shared Phase 0 fixture parity; PASS identical 300-entry feed fixture; PASS Expo FlatList and Flutter ListView.builder source contract; PASS dynamic 200% text layout contracts\n");

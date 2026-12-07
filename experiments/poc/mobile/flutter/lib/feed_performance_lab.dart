import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

typedef FeedFixtureLoader = Future<Map<String, dynamic>> Function();

class FeedPerformanceLab extends StatefulWidget {
  const FeedPerformanceLab({super.key, this.fixtureLoader});

  // Tests can supply the same checked-in fixture after loading it through the
  // asset bundle's real async path. The app keeps the bundled loader by default.
  final FeedFixtureLoader? fixtureLoader;

  @override
  State<FeedPerformanceLab> createState() => _FeedPerformanceLabState();
}

class _FeedPerformanceLabState extends State<FeedPerformanceLab> {
  late final Future<Map<String, dynamic>> _fixture =
      widget.fixtureLoader?.call() ?? _loadFixture();
  bool _largeText = false;

  Future<Map<String, dynamic>> _loadFixture() async {
    final raw = await rootBundle.loadString('assets/feed-performance-fixture.json');
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Feed Performance Lab'),
            Text('DEC-025 · POC-PERF-01', style: TextStyle(fontSize: 11)),
          ],
        ),
        actions: [
          TextButton(
            key: const ValueKey('feed-text-scale-toggle'),
            onPressed: () => setState(() => _largeText = !_largeText),
            child: Text(_largeText ? '100%' : '200% text'),
          ),
        ],
      ),
      body: FutureBuilder<Map<String, dynamic>>(
        future: _fixture,
        builder: (context, snapshot) {
          if (snapshot.hasError) {
            return Center(child: Text('Feed fixture failed to load: ${snapshot.error}'));
          }
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }
          final fixture = snapshot.data!;
          final entries = fixture['entries'] as List<dynamic>;
          // Preserve the compact benchmark geometry at normal text size, but
          // let cards grow at 200% so scaled text is not clipped or overflowed.
          final itemExtent = _largeText ? 280.0 : 232.0;
          final cardHeight = itemExtent - 12.0;
          return MediaQuery(
            data: MediaQuery.of(context).copyWith(
              textScaler: TextScaler.linear(_largeText ? 2.0 : 1.0),
            ),
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Text('${entries.length} deterministic synthetic entries'),
                  ),
                ),
                Expanded(
                  child: ListView.builder(
                    key: const ValueKey('feed-performance-list'),
                    itemCount: entries.length,
                    itemExtent: _largeText ? null : 232,
                    padding: const EdgeInsets.all(12),
                    itemBuilder: (context, index) {
                      final entry = entries[index] as Map<String, dynamic>;
                      final kind = entry['kind'] as String;
                      return SizedBox(
                        key: ValueKey<String>(entry['id'] as String),
                        height: itemExtent,
                        child: Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: SizedBox(
                            height: cardHeight,
                            child: Card(
                              margin: EdgeInsets.zero,
                              child: Padding(
                                padding: const EdgeInsets.all(12),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Row(
                                      children: [
                                        CircleAvatar(
                                          radius: 14,
                                          backgroundColor: const Color(0xFFDCE3ED),
                                          child: Text(
                                            (entry["author"] as String).split(" ").map((part) => part[0]).join().substring(0, 2),
                                            style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Expanded(
                                          child: Text(
                                            entry['author'] as String,
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Text(
                                          'Synthetic · ${entry['id']}',
                                          style: const TextStyle(fontSize: 10),
                                        ),
                                      ],
                                    ),
                                    Text(
                                      entry['text'] as String,
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(fontSize: 14),
                                    ),
                                    SizedBox(
                                      height: 72,
                                      width: double.infinity,
                                      child: DecoratedBox(
                                        decoration: BoxDecoration(
                                          color: kind == 'text' ? const Color(0xFFF7F8FA) : const Color(0xFFE8EDF4),
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        child: kind == 'text'
                                            ? const SizedBox.expand()
                                            : Center(
                                                child: Text(
                                                  entry['mediaLabel'] as String,
                                                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                                                ),
                                              ),
                                      ),
                                    ),
                                    Text(
                                      'Post preview · $kind content',
                                      style: const TextStyle(fontSize: 11),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

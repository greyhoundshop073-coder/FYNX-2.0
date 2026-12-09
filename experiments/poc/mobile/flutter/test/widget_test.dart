import 'dart:convert';

import 'package:flutter/foundation.dart' show ValueKey;
import 'package:flutter/material.dart' show Scrollable;
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fynx_poc_flutter/main.dart';

Future<Map<String, dynamic>> loadCanonicalFeedFixture(WidgetTester tester) async {
  // Asset I/O must run outside the widget test's fake-async zone. This still
  // reads the real checked-in asset and makes the UI tests deterministic.
  final raw = await tester.runAsync(
    () => rootBundle.loadString('assets/feed-performance-fixture.json'),
  );
  if (raw == null) throw StateError('Feed performance fixture asset did not load');
  final fixture = jsonDecode(raw) as Map<String, dynamic>;
  if (fixture['entries'] is! List || (fixture['entries'] as List).length != 300) {
    throw StateError('Feed performance fixture must contain exactly 300 entries');
  }
  return fixture;
}

void main() {
  testWidgets('loads shared fixtures and exposes all twelve task cards', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();

    expect(find.text('Shared Phase 0 task lab'), findsOneWidget);
    expect(find.text('TASK-01'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('TASK-12'), 350, scrollable: find.byType(Scrollable).first);
    await tester.pumpAndSettle();
    expect(find.text('TASK-12'), findsOneWidget);
  });

  testWidgets('session control updates the visible session state in TASK-01', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final list = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('Sign in as USER-A (local mock)'), 300, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sign in as USER-A (local mock)'));
    await tester.pumpAndSettle();

    expect(find.text('Local session state: active · fixture SESSION-VALID'), findsOneWidget);
  });

  testWidgets('TASK-02 system Back returns from profile to the previous route', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final list = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('Open USER-B profile'), 300, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Open USER-B profile'));
    await tester.pumpAndSettle();
    await tester.drag(list, const Offset(0, 1600));
    await tester.pumpAndSettle();

    expect(find.text('Current route: Profile:USER-B · navigation depth: 2'), findsOneWidget);
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('Current route: Home · navigation depth: 1'), findsOneWidget);
  });

  testWidgets('TASK-10 presents API-backed reservation and release actions', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final list = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('TASK-10'), 300, scrollable: list);
    await tester.pumpAndSettle();
    expect(find.text('Use demo-token-user-b as the buyer. demo-token-user-a owns SHOP-A and is blocked from reserving its own listing.'), findsOneWidget);
    expect(find.text('Reserve one unit (API)'), findsOneWidget);
    expect(find.text('Replay same reservation key'), findsOneWidget);
    expect(find.text('Release inventory hold'), findsOneWidget);
  });

  testWidgets('repeated publish is suppressed with one canonical post outcome', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final list = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('Publish once'), 350, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Publish once'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Repeat publish tap'), 250, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Repeat publish tap'));
    await tester.pumpAndSettle();

    expect(find.text('Local mock audience: Followers · local mock status: accepted'), findsOneWidget);
    expect(find.text('Last local mock outcome: duplicate suppressed'), findsOneWidget);
  });
  testWidgets('Feed Performance Lab lazily builds the canonical 300-entry feed', (tester) async {
    final fixture = await loadCanonicalFeedFixture(tester);
    await tester.pumpWidget(FynxPocApp(feedFixtureLoader: () async => fixture));
    await tester.pumpAndSettle();

    final openFeedButton = find.byKey(const ValueKey('open-feed-performance-lab'));
    await tester.ensureVisible(openFeedButton);
    await tester.tap(openFeedButton);
    // The injected fixture future is already backed by the canonical asset;
    // settle only after FutureBuilder has received that completed future.
    await tester.pumpAndSettle();

    expect(find.text('Feed Performance Lab'), findsOneWidget);
    expect(find.text('300 deterministic synthetic entries'), findsOneWidget);
    expect(find.byKey(const ValueKey('FEED-0001')), findsOneWidget);
    expect(find.byKey(const ValueKey('FEED-0300')), findsNothing);

    final feedScrollable = find.descendant(
      of: find.byKey(const ValueKey('feed-performance-list')),
      matching: find.byType(Scrollable),
    );
    await tester.scrollUntilVisible(
      find.byKey(const ValueKey('FEED-0300')),
      500,
      scrollable: feedScrollable,
      maxScrolls: 200,
    );
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('FEED-0300')), findsOneWidget);
  });

  testWidgets('Feed Performance Lab remains renderable at 200 percent text scale', (tester) async {
    final fixture = await loadCanonicalFeedFixture(tester);
    await tester.pumpWidget(FynxPocApp(feedFixtureLoader: () async => fixture));
    await tester.pumpAndSettle();
    final openFeedButton = find.byKey(const ValueKey('open-feed-performance-lab'));
    await tester.ensureVisible(openFeedButton);
    await tester.tap(openFeedButton);
    // The injected fixture future is already backed by the canonical asset;
    // settle only after FutureBuilder has received that completed future.
    await tester.pumpAndSettle();

    await tester.tap(find.byKey(const ValueKey('feed-text-scale-toggle')));
    // One frame is enough for the synchronous scale toggle. Avoid waiting for
    // an indeterminate progress animation if fixture loading regresses.
    await tester.pump();

    expect(find.text('200% text'), findsNothing);
    expect(find.text('100%'), findsOneWidget);
    expect(find.byKey(const ValueKey('FEED-0001')), findsOneWidget);
    expect(
      tester.getSize(find.byKey(const ValueKey('FEED-0001'))).height,
      greaterThanOrEqualTo(280),
      reason: 'Feed cards must grow to preserve content at 200% text scale',
    );
    expect(tester.takeException(), isNull);
  });

}

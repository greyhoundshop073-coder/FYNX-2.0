import 'package:flutter/foundation.dart' show ValueKey;
import 'package:flutter/material.dart' show Scrollable;
import 'package:flutter_test/flutter_test.dart';
import 'package:fynx_poc_flutter/main.dart';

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
    await tester.scrollUntilVisible(find.text('Sign in as USER-A'), 300, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sign in as USER-A'));
    await tester.pumpAndSettle();

    expect(find.text('Server session state: active · fixture SESSION-VALID'), findsOneWidget);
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

    expect(find.text('Audience: Followers · canonical post status: accepted'), findsOneWidget);
    expect(find.text('Last publish outcome: duplicate suppressed'), findsOneWidget);
  });
  testWidgets('Feed Performance Lab lazily builds the canonical 300-entry feed', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();

    final openFeedButton = find.byKey(const ValueKey('open-feed-performance-lab'));
    await tester.ensureVisible(openFeedButton);
    await tester.tap(openFeedButton);
    // Advance through the Material route transition and the asynchronous
    // bundled-fixture load. Do not use pumpAndSettle while the progress
    // indicator is active.
    await tester.pump(const Duration(milliseconds: 400));
    await tester.pump(const Duration(milliseconds: 600));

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
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final openFeedButton = find.byKey(const ValueKey('open-feed-performance-lab'));
    await tester.ensureVisible(openFeedButton);
    await tester.tap(openFeedButton);
    // Advance through the Material route transition and the asynchronous
    // bundled-fixture load. Do not use pumpAndSettle while the progress
    // indicator is active.
    await tester.pump(const Duration(milliseconds: 400));
    await tester.pump(const Duration(milliseconds: 600));

    await tester.tap(find.byKey(const ValueKey('feed-text-scale-toggle')));
    await tester.pumpAndSettle();

    expect(find.text('200% text'), findsNothing);
    expect(find.text('100%'), findsOneWidget);
    expect(find.byKey(const ValueKey('FEED-0001')), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

}

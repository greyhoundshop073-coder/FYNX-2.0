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
    expect(find.text('TASK-12'), findsOneWidget);
  });

  testWidgets('session controls update the mock session state', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Sign in as USER-A'));
    await tester.tap(find.text('Sign in as USER-A'));
    await tester.pump();

    expect(find.text('Server session state: active · fixture SESSION-VALID'), findsOneWidget);
  });

  testWidgets('repeated publish is suppressed by the same synthetic idempotency key', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Publish once'));
    await tester.tap(find.text('Publish once'));
    await tester.pump();
    await tester.ensureVisible(find.text('Repeat publish tap'));
    await tester.tap(find.text('Repeat publish tap'));
    await tester.pump();

    expect(find.text('Audience: Followers · canonical post status: accepted'), findsOneWidget);
  });
}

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

  testWidgets('session controls update the mock session state', (tester) async {
    await tester.pumpWidget(const FynxPocApp());
    await tester.pumpAndSettle();
    final list = find.byType(Scrollable).first;
    await tester.scrollUntilVisible(find.text('Sign in as USER-A'), 300, scrollable: list);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sign in as USER-A'));
    await tester.pumpAndSettle();

    expect(find.text('Current session: active'), findsOneWidget);
  });

  testWidgets('repeated publish is suppressed by the same synthetic idempotency key', (tester) async {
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

    expect(find.text('Duplicate publish suppressed by the same synthetic idempotency key.'), findsOneWidget);
  });
}

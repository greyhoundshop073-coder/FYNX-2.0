import 'package:flutter_test/flutter_test.dart';
import 'package:fynx_poc_flutter/main.dart';
void main(){
 testWidgets('shows the POC and mock session controls',(tester)async{
  await tester.pumpWidget(const FynxPocApp());
  expect(find.text('Flutter technical experiment'),findsOneWidget);
  expect(find.text('Session: signedOut'),findsOneWidget);
  await tester.tap(find.text('Mock sign in'));await tester.pump();
  expect(find.text('Session: active'),findsOneWidget);
  expect(find.text('Mock session active. No credentials sent.'),findsOneWidget);
 });
 testWidgets('revocation is represented',(tester)async{
  await tester.pumpWidget(const FynxPocApp());await tester.tap(find.text('Revoke'));await tester.pump();
  expect(find.text('Session: revoked'),findsOneWidget);
 });
}

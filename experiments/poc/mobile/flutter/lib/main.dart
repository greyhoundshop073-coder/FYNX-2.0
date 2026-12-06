import 'package:flutter/material.dart';
void main()=>runApp(const FynxPocApp());
class FynxPocApp extends StatelessWidget {
 const FynxPocApp({super.key});
 @override Widget build(BuildContext context)=>MaterialApp(title:'FYNX Phase 0 Flutter POC',theme:ThemeData(colorSchemeSeed:const Color(0xFF34445E),useMaterial3:true),home:const POCSessionScreen());
}
enum MockSession { signedOut, active, expired, revoked }
class POCSessionScreen extends StatefulWidget {
 const POCSessionScreen({super.key});
 @override State<POCSessionScreen> createState()=>_POCSessionScreenState();
}
class _POCSessionScreenState extends State<POCSessionScreen> {
 MockSession session=MockSession.signedOut;
 String name='Demo account',bio='Synthetic POC profile',notice='No network or provider is connected. All data is synthetic.';
 void updateSession(MockSession next,String message)=>setState((){session=next;notice=message;});
 @override Widget build(BuildContext context)=>Scaffold(body:SafeArea(child:ListView(padding:const EdgeInsets.all(20),children:[
 const Text('FYNX 2.0 · PHASE 0',style:TextStyle(fontWeight:FontWeight.bold,letterSpacing:1.2)),
 const SizedBox(height:12),Text('Flutter technical experiment',style:Theme.of(context).textTheme.headlineMedium),
 const Text('Small isolated harness; no production navigation or real services.'),const SizedBox(height:16),
 Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
 Text('Mock session lifecycle',style:Theme.of(context).textTheme.titleLarge),Text('Session: ${session.name}'),
 Wrap(spacing:8,runSpacing:8,children:[
 FilledButton(onPressed:()=>updateSession(MockSession.active,'Mock session active. No credentials sent.'),child:const Text('Mock sign in')),
 OutlinedButton(onPressed:()=>updateSession(MockSession.expired,'Session expired locally.'),child:const Text('Expire')),
 OutlinedButton(onPressed:()=>updateSession(MockSession.revoked,'Session revoked locally.'),child:const Text('Revoke')),
 OutlinedButton(onPressed:()=>updateSession(MockSession.signedOut,'Signed out locally.'),child:const Text('Log out'))])]))),
 Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
 Text('Synthetic profile form',style:Theme.of(context).textTheme.titleLarge),
 TextFormField(initialValue:name,decoration:const InputDecoration(labelText:'Name'),onChanged:(v)=>setState(()=>name=v)),
 TextFormField(initialValue:bio,minLines:2,maxLines:4,decoration:const InputDecoration(labelText:'Bio'),onChanged:(v)=>setState(()=>bio=v)),
 const SizedBox(height:8),Text('Preview: $name — $bio')]))),
 Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
 Text('Harness notice',style:Theme.of(context).textTheme.titleLarge),Semantics(liveRegion:true,child:Text(notice)),const Text('Synthetic identity: user-demo-001')]))),
 ])));
}

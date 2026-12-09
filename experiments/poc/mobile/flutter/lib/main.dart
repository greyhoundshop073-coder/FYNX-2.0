import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'poc_api_client.dart';
import 'feed_performance_lab.dart';

void main() => runApp(const FynxPocApp());

class FynxPocApp extends StatelessWidget {
  const FynxPocApp({super.key, this.feedFixtureLoader});

  final FeedFixtureLoader? feedFixtureLoader;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'FYNX Phase 0 Flutter POC',
    theme: ThemeData(colorSchemeSeed: const Color(0xFF34445E), useMaterial3: true),
    home: POCSessionScreen(feedFixtureLoader: feedFixtureLoader),
  );
}

enum MockSession { signedOut, active, expired, revoked }

class POCSessionScreen extends StatefulWidget {
  const POCSessionScreen({super.key, this.feedFixtureLoader});

  final FeedFixtureLoader? feedFixtureLoader;

  @override
  State<POCSessionScreen> createState() => _POCSessionScreenState();
}

class _POCSessionScreenState extends State<POCSessionScreen> {
  MockSession session = MockSession.signedOut;
  Map<String, dynamic> fixtures = {};
  bool fixturesReady = false;
  String notice = 'Local synthetic task harness. Optional authenticated POC API can be configured; no external provider is connected.';
  final List<String> routeStack = ['Home'];
  String bio = 'Synthetic seller and creator account';
  final TextEditingController profileBioController = TextEditingController(text: 'Synthetic seller and creator account');
  final TextEditingController apiBaseUrlController = TextEditingController(text: 'http://10.0.2.2:4100');
  final TextEditingController apiTokenController = TextEditingController();
  bool apiBusy = false;
  String apiStatus = 'No backend API connected. Configure the local POC address and synthetic token.';
  String apiProfileUserId = '';
  String apiPostId = '';
  String apiMessageId = '';
  String apiPostKey = 'flutter-post-${DateTime.now().microsecondsSinceEpoch}';
  String savedBio = 'Synthetic seller and creator account';
  bool profileSaveFails = false;
  String mediaState = 'not selected';
  bool networkOnline = true;
  String postText = 'A synthetic FYNX post for the Phase 0 task script.';
  String audience = 'Followers';
  bool postPublished = false;
  String publishOutcome = 'not published';
  String messageText = 'Hello from USER-A';
  String apiMessageKey = 'flutter-message-${DateTime.now().microsecondsSinceEpoch}';
  int serverMessageCount = 0;
  List<dynamic> apiIdentities = [];
  Map<String, dynamic>? apiListing;
  String apiAssetId = '';
  String apiAssetKey = 'flutter-media-${DateTime.now().microsecondsSinceEpoch}';
  bool privateApiAccess = false;
  String apiReservationId = '';
  String apiReservationKey = 'flutter-reserve-${DateTime.now().microsecondsSinceEpoch}';
  String apiReservationStatus = 'No inventory hold requested.';
  String lastMessageId = 'message-online-1';
  String pendingMessage = '';
  final Set<String> seenMessages = {'seed-0'};
  final List<String> messages = ['Hello from the synthetic conversation'];
  String activeIdentity = 'USER-A';
  String productVariant = 'blue';
  String productChatContext = '';
  bool privateAccess = true;
  bool largeText = false;

  String get currentRoute => routeStack.isEmpty ? 'Home' : routeStack.last;

  @override
  void initState() {
    super.initState();
    rootBundle.loadString('assets/phase0-fixtures.json').then((value) {
      if (!mounted) return;
      final decoded = jsonDecode(value) as Map<String, dynamic>;
      setState(() {
        fixtures = decoded;
        bio = decoded['users'][0]['bio'] as String;
        savedBio = bio;
        profileBioController.text = bio;
        fixturesReady = true;
      });
    }).catchError((Object error) {
      if (mounted) setState(() => notice = 'Shared fixture load failed: $error');
    });
  }

  void pushRoute(String route) => setState(() => routeStack.add(route));
  void goBack() {
    if (routeStack.length > 1) setState(() => routeStack.removeLast());
  }

  void addMessage(String id, String text) {
    if (seenMessages.contains(id)) return;
    setState(() {
      seenMessages.add(id);
      messages.add(text);
    });
  }

  void reconnect() {
    setState(() => networkOnline = true);
    if (pendingMessage.isNotEmpty) {
      addMessage('offline-message-1', pendingMessage);
      setState(() {
        pendingMessage = '';
        notice = 'Local mock queue replayed once; backend delivery is not implied.';
      });
    } else {
      setState(() => notice = 'Connection restored; no pending message to send.');
    }
  }

  void publishPost() {
    if (postText.trim().isEmpty) {
      setState(() => notice = 'Post validation failed: text is required.');
    } else if (postPublished) {
      setState(() {
        publishOutcome = 'duplicate suppressed';
        notice = 'Duplicate publish suppressed by the same synthetic idempotency key.';
      });
    } else {
      setState(() {
        postPublished = true;
        publishOutcome = 'accepted';
        notice = 'Mock server accepted POST-A1. Audience: $audience.';
      });
    }
  }

  void saveProfile() {
    if (activeIdentity != 'USER-A') {
      setState(() => notice = 'Denied: only USER-A can edit this personal profile.');
    } else if (profileSaveFails) {
      setState(() => notice = 'Mock server failed the save. Draft bio remains available for retry.');
    } else {
      setState(() {
        savedBio = bio;
        notice = 'Profile saved after mock-server acknowledgement.';
      });
    }
  }

  @override
  void dispose() {
    profileBioController.dispose();
    apiBaseUrlController.dispose();
    apiTokenController.dispose();
    super.dispose();
  }

  Future<void> withApi(Future<void> Function(PocApiClient client) operation) async {
    if (apiBusy) return;
    setState(() => apiBusy = true);
    PocApiClient? client;
    try {
      client = PocApiClient(
        baseUrl: apiBaseUrlController.text,
        token: apiTokenController.text,
      );
      await operation(client);
    } catch (error) {
      if (mounted) {
        setState(() {
          apiStatus = error.toString();
          notice = 'Backend API did not confirm this action.';
        });
      }
    } finally {
      client?.close();
      if (mounted) setState(() => apiBusy = false);
    }
  }

  Future<void> validateApiSession() => withApi((client) async {
    final profile = await client.getProfile();
    if (!mounted) return;
    setState(() {
      session = MockSession.active;
      apiProfileUserId = profile['userId'] as String;
      activeIdentity = apiProfileUserId == 'user-a' ? 'USER-A' : apiProfileUserId;
      apiStatus = 'Backend session accepted · $apiProfileUserId';
      notice = 'TASK-01 session validated by the backend.';
    });
  });

  Future<void> loadProfileFromApi() => withApi((client) async {
    final profile = await client.getProfile();
    if (!mounted) return;
    final loadedBio = profile['bio'] as String;
    setState(() {
      bio = loadedBio;
      savedBio = loadedBio;
      profileBioController.text = loadedBio;
      apiProfileUserId = profile['userId'] as String;
      apiStatus = 'Profile loaded from backend · $apiProfileUserId';
      notice = 'TASK-03 profile loaded from PostgreSQL-backed API.';
    });
  });

  Future<void> saveProfileToApi() => withApi((client) async {
    final saved = await client.updateProfile(bio);
    if (!mounted) return;
    final savedValue = saved['bio'] as String;
    setState(() {
      bio = savedValue;
      savedBio = savedValue;
      profileBioController.text = savedValue;
      apiProfileUserId = saved['userId'] as String;
      apiStatus = 'Server confirmed profile save · $apiProfileUserId';
      notice = 'TASK-03 profile update was confirmed by the backend.';
    });
  });

  Future<void> publishPostToApi() => withApi((client) async {
    final created = await client.publishPost(apiPostKey, postText);
    final postId = created['postId'] as String;
    final confirmed = await client.readPost(postId);
    if (!mounted) return;
    setState(() {
      apiPostId = postId;
      apiStatus = 'Server-confirmed post ${confirmed['status']} · $postId';
      notice = 'TASK-05 post was committed and read back from the backend.';
    });
  });

  Future<void> sendMessageToApi() => withApi((client) async {
    final result = await client.sendMessage(
      conversationId: 'CONVO-A',
      idempotencyKey: apiMessageKey,
      body: messageText,
      contextProductId: productChatContext.isEmpty ? null : 'PRODUCT-A',
    );
    final message = result['message'] as Map<String, dynamic>;
    final messageId = message['id'].toString();
    if (!mounted) return;
    setState(() {
      apiMessageId = messageId;
      apiStatus = '${result['duplicate'] == true ? 'Duplicate suppressed' : 'Server persisted'} message $messageId';
      notice = 'TASK-06 message acknowledged by the backend.';
    });
    addMessage('server-$messageId', message['body'] as String);
  });

  Future<void> loadMessagesFromApi() => withApi((client) async {
    final result = await client.readMessages(conversationId: 'CONVO-A');
    final serverMessages = result['messages'] as List<dynamic>;
    if (!mounted) return;
    for (final item in serverMessages) {
      final message = item as Map<String, dynamic>;
      addMessage('server-${message['id']}', message['body'] as String);
    }
    setState(() {
      serverMessageCount = serverMessages.length;
      apiStatus = 'Loaded $serverMessageCount messages from CONVO-A.';
      notice = 'TASK-06 history loaded from the backend.';
    });
  });

  Future<void> resolveNotificationFromApi() => withApi((client) async {
    final result = await client.resolveNotificationTarget('notification-a-1');
    final target = result['target'] as Map<String, dynamic>;
    if (!mounted) return;
    setState(() {
      apiStatus = 'Server target: ${target['type']} · ${target['id']} · ${target['route']}';
      notice = 'TASK-07 notification target resolved by the backend.';
    });
    if (target['type'] == 'conversation') pushRoute('Conversation:CONVO-A');
    if (target['type'] == 'post') pushRoute('Post:POST-B1');
  });

  Widget action(String label, VoidCallback onPressed, {bool enabled = true, Key? key}) {
    return Padding(
      padding: const EdgeInsets.only(right: 8, bottom: 8),
      child: FilledButton.tonal(
        key: key,
        onPressed: enabled ? onPressed : null,
        child: Text(label),
      ),
    );
  }

  Widget taskCard(String id, String title, List<Widget> children) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(id, style: const TextStyle(fontWeight: FontWeight.w800, letterSpacing: 1.0)),
            const SizedBox(height: 4),
            Text(title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            ...children,
          ],
        ),
      ),
    );
  }

  Widget taskText(String value) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Text(value),
  );

  Future<void> loadIdentitiesFromApi() => withApi((client) async {
    final result = await client.listActingIdentities();
    if (!mounted) return;
    setState(() {
      apiIdentities = result['identities'] as List<dynamic>;
      apiStatus = 'Server returned ${apiIdentities.length} authorized identity option(s).';
      notice = 'TASK-08 identity list loaded from backend.';
    });
  });

  Future<void> selectPersonalFromApi() => withApi((client) async {
    final result = await client.selectPersonalIdentity();
    final identity = result['identity'] as Map<String, dynamic>;
    if (!mounted) return;
    setState(() {
      activeIdentity = identity['id'].toString();
      apiStatus = 'Backend selected personal identity · actor ${result['actorId']}';
      notice = 'TASK-08 personal identity selected by backend.';
    });
  });

  Future<void> selectShopFromApi() => withApi((client) async {
    final result = await client.selectShopIdentity('SHOP-A');
    final identity = result['identity'] as Map<String, dynamic>;
    if (!mounted) return;
    setState(() {
      activeIdentity = identity['id'].toString();
      apiStatus = 'SHOP-A · role ${result['role']} · capabilities ${result['capabilities']}';
      notice = 'TASK-08 shop identity selected using server membership and role.';
    });
  });

  Future<void> readOwnerSettingFromApi() => withApi((client) async {
    final result = await client.readOwnerSetting('SHOP-A', 'PAYOUT_SETTINGS');
    if (!mounted) return;
    setState(() {
      apiStatus = 'Owner setting allowed · ${result['value']}';
      notice = 'TASK-08 owner-only setting authorization confirmed.';
    });
  });

  Future<void> loadListingFromApi() => withApi((client) async {
    final result = await client.getMarketplaceListing('PRODUCT-A');
    if (!mounted) return;
    final variants = result['variants'] as List<dynamic>? ?? [];
    setState(() {
      apiListing = result;
      apiStatus = 'Canonical ${result['productId']} · ${result['title']} · ${variants.length} variant(s)';
      notice = 'TASK-09 canonical marketplace product detail loaded.';
    });
  });

  Future<void> registerMediaMetadataFromApi() => withApi((client) async {
    final result = await client.registerMediaMetadata(
      idempotencyKey: apiAssetKey,
      mediaType: 'image',
      byteSize: 430080,
      checksum: 'a' * 64,
    );
    if (!mounted) return;
    setState(() {
      apiAssetId = result['assetId'].toString();
      apiStatus = 'Metadata registered · $apiAssetId · status ${result['status']} · no file bytes transferred';
      notice = 'TASK-04 synthetic metadata registered; this is not a real upload.';
    });
  });

  Future<void> completeMediaMetadataFromApi() => withApi((client) async {
    final result = await client.completeMediaMetadata(apiAssetId);
    if (!mounted) return;
    setState(() {
      apiStatus = 'Metadata state ${result['status']} · $apiAssetId · no object-storage transfer occurred';
      notice = 'TASK-04 metadata completion confirmed; actual upload remains unimplemented.';
    });
  });

  Future<void> readMediaMetadataFromApi() => withApi((client) async {
    final result = await client.getMediaMetadata(apiAssetId);
    if (!mounted) return;
    setState(() {
      apiStatus = 'Asset ${result['assetId']} · ${result['status']} · owner ${result['ownerId']}';
      notice = 'TASK-04 media metadata read back from backend.';
    });
  });

  Future<void> reserveStockFromApi() => withApi((client) async {
    final result = await client.reserveInventory(
      productId: 'PRODUCT-A',
      variantId: 'VARIANT-A-LAST',
      quantity: 1,
      idempotencyKey: apiReservationKey,
    );
    if (!mounted) return;
    setState(() {
      apiReservationId = result['reservationId'].toString();
      apiReservationStatus = 'Reservation $apiReservationId · ${result['status']} · expires ${result['expiresAt']} · remaining stock ${result['availableStock']} · duplicate ${result['duplicate']}';
      apiStatus = 'TASK-10 inventory hold committed by PostgreSQL.';
      notice = 'TASK-10 one-unit synthetic stock hold committed; no order or payment was created.';
    });
  });

  Future<void> releaseStockFromApi() => withApi((client) async {
    final result = await client.releaseInventory(apiReservationId);
    if (!mounted) return;
    setState(() {
      apiReservationStatus = 'Reservation ${result['reservationId']} · ${result['status']} · available stock ${result['availableStock']} · duplicate ${result['duplicate']}';
      apiStatus = 'TASK-10 inventory hold release confirmed by PostgreSQL.';
      notice = 'TASK-10 inventory hold released; no order or payment was created.';
    });
  });

  Future<void> loadPrivateResourceFromApi() => withApi((client) async {
    final result = await client.getPrivateResource('user-b', 'PRIVATE-B');
    if (!mounted) return;
    setState(() {
      privateApiAccess = true;
      apiStatus = 'Private resource granted · owner ${result['ownerId']} · viewer ${result['viewerId']}';
      notice = 'TASK-11 private resource access granted by backend.';
    });
  });

  Future<void> authorizePrivateSubscriptionFromApi() => withApi((client) async {
    final result = await client.authorizePrivateSubscription('user-b', 'PRIVATE-B');
    if (!mounted) return;
    setState(() {
      apiStatus = 'Authorized: ${result['authorized']} · transport: ${result['transport']} · no live subscription opened';
      notice = 'TASK-11 authorization check passed; no WebSocket was opened.';
    });
  });

  Future<void> revokePrivateResourceFromApi() => withApi((client) async {
    final result = await client.revokeViewerAccess(
      ownerId: 'user-b',
      resourceId: 'PRIVATE-B',
      granteeId: 'user-a',
      idempotencyKey: 'flutter-task11-revoke-${DateTime.now().microsecondsSinceEpoch}',
    );
    if (!mounted) return;
    setState(() {
      privateApiAccess = false;
      apiStatus = 'Revocation committed · duplicate ${result['duplicate']} · owner ${result['ownerId']}';
      notice = 'TASK-11 owner revocation committed; switch back to USER-A to verify denial.';
    });
  });

  @override
  Widget build(BuildContext context) {
    final userA = fixturesReady ? fixtures['users'][0]['id'] as String : 'USER-A';
    final userB = fixturesReady ? fixtures['users'][1]['id'] as String : 'USER-B';
    final staffRole = fixturesReady ? fixtures['shop']['staffRole'] as String : 'CATALOG_EDITOR';

    return PopScope<void>(
      canPop: routeStack.length <= 1,
      onPopInvokedWithResult: (didPop, result) {
        if (!didPop) goBack();
      },
      child: Scaffold(
      body: MediaQuery(
        data: MediaQuery.of(context).copyWith(
          textScaler: TextScaler.linear(largeText ? 2.0 : 1.0),
        ),
        child: SafeArea(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Text('FYNX 2.0 · DEC-025', style: TextStyle(fontWeight: FontWeight.bold, letterSpacing: 1.1)),
              const SizedBox(height: 8),
              Text('Shared Phase 0 task lab', style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 4),
              Text('Flutter candidate · PUX-P0-04 · local synthetic behavior only'),
              taskCard('RUN CONTEXT', 'Shared fixtures and navigation state', [
                taskText('Contract: ${fixturesReady ? fixtures['contract']['id'] : 'loading shared fixture'}'),
                taskText('Fixture: $userA / $userB / SHOP-A / STAFF-A / CONVO-A / PRODUCT-A'),
                taskText('Current route: $currentRoute · navigation depth: ${routeStack.length}'),
                taskText('Current session: ${session.name}'),
                Wrap(children: [
                  action(
                    'Open Feed Performance Lab',
                    () => Navigator.of(context, rootNavigator: true).push<void>(
                      MaterialPageRoute<void>(
                        builder: (_) => FeedPerformanceLab(
                          fixtureLoader: widget.feedFixtureLoader,
                        ),
                      ),
                    ),
                    key: const ValueKey('open-feed-performance-lab'),
                  ),
                  action('System Back', goBack, enabled: routeStack.length > 1),
                  action('Network online', () => setState(() { networkOnline = true; notice = 'Network is online.'; })),
                  action('Network offline', () => setState(() { networkOnline = false; notice = 'Network interrupted in the local harness.'; })),
                ]),
                Semantics(liveRegion: true, child: Text(notice, style: const TextStyle(fontWeight: FontWeight.w600))),
              ]),
              taskCard('TASK-01', 'Sign in and recover session', [
                taskText('Local session state: ${session.name} · fixture SESSION-VALID'),
                Wrap(children: [
                  action('Sign in as USER-A (local mock)', () => setState(() { session = MockSession.active; notice = 'Local session simulation only; backend authentication not implied.'; })),
                  action('Validate API session', validateApiSession, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Apply expired session (local mock)', () => setState(() { session = MockSession.expired; notice = 'Local expired-session simulation selected.'; })),
                  action('Revoke session (local mock)', () => setState(() { session = MockSession.revoked; privateAccess = false; notice = 'Local session revoked; private cached content cleared.'; })),
                  action('Sign out (local mock)', () => setState(() { session = MockSession.signedOut; privateAccess = false; notice = 'Local sign-out selected; private cached content cleared.'; })),
                ]),
              ]),
              taskCard('TASK-02', 'Open another profile and return', [
                taskText('Feed marker preserved: item 8 · USER-B public posts only'),
                Wrap(children: [
                  action('Open USER-B profile', () => pushRoute('Profile:USER-B')),
                  action('Open USER-B public post', () => pushRoute('Post:POST-B1')),
                  action('Back to prior route', goBack, enabled: routeStack.length > 1),
                ]),
                taskText('Private post POST-B-PRIVATE is not part of this view.'),
              ]),
              taskCard('TASK-03', 'Edit own profile and recover save', [
                taskText('Local mock restricts edits to USER-A; API mode edits the authenticated account’s own profile. Saved bio: $savedBio'),
                TextFormField(controller: profileBioController, key: const ValueKey('profile-bio'), maxLines: 2, decoration: const InputDecoration(labelText: 'Synthetic profile bio'), onChanged: (value) => setState(() => bio = value)),
                const SizedBox(height: 8),
                TextFormField(controller: apiBaseUrlController, decoration: const InputDecoration(labelText: 'POC API base URL'), onChanged: (_) => setState(() {})),
                TextFormField(controller: apiTokenController, obscureText: true, decoration: const InputDecoration(labelText: 'Synthetic POC bearer token (memory only)'), onChanged: (_) => setState(() {})),
                Wrap(children: [
                  action(profileSaveFails ? 'Disable local mock failure' : 'Simulate local mock failure', () => setState(() => profileSaveFails = !profileSaveFails)),
                  action('Save local mock profile', saveProfile),
                  action('Load profile from API', loadProfileFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Save profile to API', saveProfileToApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                ]),
                Semantics(liveRegion: true, child: taskText(apiStatus)),
              ]),
              taskCard('TASK-04', 'Select media, preview and recover upload', [
                taskText('Valid fixture: MEDIA-A · 420 KB JPEG · $mediaState'),
                Wrap(children: [
                  action('Select MEDIA-A', () => setState(() { mediaState = 'preview ready'; notice = 'Valid synthetic image selected.'; })),
                  action('Select invalid file', () => setState(() { mediaState = 'rejected'; notice = 'Invalid/oversized media rejected before upload.'; })),
                  action('Start upload', () => setState(() {
                    if (mediaState != 'preview ready') {
                      notice = 'Select valid preview media before upload.';
                    } else if (networkOnline) {
                      mediaState = 'uploaded';
                      notice = 'Mock upload completed.';
                    } else {
                      mediaState = 'interrupted';
                      notice = 'Upload interrupted; draft retained.';
                    }
                  })),
                  action('Remove media', () => setState(() => mediaState = 'not selected')),
                  action('Retry upload', () => setState(() {
                    if (mediaState == 'interrupted' && networkOnline) mediaState = 'uploaded';
                    notice = networkOnline ? 'Local mock upload retry completed without a duplicate attachment.' : 'Still offline; retry unavailable.';
                  })),
                ]),
                taskText('BACKEND API · SYNTHETIC METADATA ONLY · no file bytes or object storage'),
                Wrap(children: [
                  action('Register media metadata', registerMediaMetadataFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Complete metadata record', completeMediaMetadataFromApi, enabled: !apiBusy && apiAssetId.isNotEmpty),
                  action('Read metadata record', readMediaMetadataFromApi, enabled: !apiBusy && apiAssetId.isNotEmpty),
                  action('New metadata key', () => setState(() { apiAssetKey = 'flutter-media-${DateTime.now().microsecondsSinceEpoch}'; apiAssetId = ''; })),
                ]),
                taskText('Asset metadata ID: ${apiAssetId.isEmpty ? 'not registered' : apiAssetId} · $apiStatus'),
              ]),
              taskCard('TASK-05', 'Create and publish a social post', [
                TextFormField(initialValue: postText, key: const ValueKey('post-text'), maxLines: 2, decoration: const InputDecoration(labelText: 'Synthetic post text'), onChanged: (value) => postText = value),
                Wrap(children: [
                  action('Audience: Followers', () => setState(() => audience = 'Followers')),
                  action('Audience: Private', () => setState(() => audience = 'Private')),
                  action('Publish once', publishPost),
                  action('Repeat publish tap', publishPost),
                ]),
                taskText('Local mock audience: $audience · local mock status: ${postPublished ? 'accepted' : 'draft'}'),
                taskText('Last local mock outcome: $publishOutcome'),
                Wrap(children: [
                  action('Publish text post to API', publishPostToApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty && postText.trim().isNotEmpty),
                  action('Replay same API publish', publishPostToApi, enabled: !apiBusy && apiPostId.isNotEmpty),
                  action('New API publish key', () => setState(() { apiPostKey = 'flutter-post-${DateTime.now().microsecondsSinceEpoch}'; apiPostId = ''; })),
                ]),
                taskText(apiPostId.isEmpty ? 'API post: not published' : 'API post: $apiPostId · $apiStatus'),
              ]),
              taskCard('TASK-06', 'Message, reconnect and deduplicate', [
                taskText('CONVO-A · ${networkOnline ? 'local mock online' : 'local mock offline'} · ${messages.length} visible local/server messages'),
                TextFormField(initialValue: messageText, key: const ValueKey('message-text'), decoration: const InputDecoration(labelText: 'Synthetic message'), onChanged: (value) => messageText = value),
                Wrap(children: [
                  action('Send local mock message', () {
                    if (messageText.trim().isEmpty) return;
                    if (!networkOnline) {
                      setState(() { pendingMessage = messageText; notice = 'Message queued locally and shown as pending, not delivered.'; });
                    } else {
                      final id = 'message-${DateTime.now().microsecondsSinceEpoch}';
                      setState(() => lastMessageId = id);
                      addMessage(id, messageText);
                      setState(() => notice = 'Mock server persisted message before accepted state.');
                    }
                  }),
                  action('Reconnect local mock queue', reconnect),
                  action('Replay duplicate event (local mock)', () {
                    addMessage(lastMessageId, messageText);
                    setState(() => notice = 'Duplicate local mock event replay ignored.');
                  }),
                  action('Send message to API', sendMessageToApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty && messageText.trim().isNotEmpty),
                  action('Replay same API message', sendMessageToApi, enabled: !apiBusy && apiMessageId.isNotEmpty),
                  action('Load backend history', loadMessagesFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('New API message key', () => setState(() { apiMessageKey = 'flutter-message-${DateTime.now().microsecondsSinceEpoch}'; apiMessageId = ''; })),
                ]),
                taskText('Pending local offline message: ${pendingMessage.isEmpty ? 'none' : pendingMessage}'),
                taskText('Server history loaded: $serverMessageCount · $apiStatus'),
              ]),
              taskCard('TASK-07', 'Open a notification deep link', [
                taskText('Local fixture NOTIF-A points to POST-B1; API resolution uses the server-owned notification target.'),
                Wrap(children: [
                  action('Cold-start deep link', () => setState(() {
                    routeStack..clear()..addAll(['Home', 'Post:POST-B1']);
                    notice = 'Cold-start link opened target with safe Home parent.';
                  })),
                  action('Warm-start deep link', () {
                    pushRoute('Post:POST-B1');
                    setState(() => notice = 'Warm-start link pushed canonical target.');
                  }),
                  action('Open deleted target', () {
                    pushRoute('Unavailable');
                    setState(() => notice = 'Deleted or inaccessible target shows safe unavailable state.');
                  }),
                  action('Resolve notification with API', resolveNotificationFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                ]),
                taskText(apiStatus),
              ]),
              taskCard('TASK-08', 'Switch personal and business identity', [
                taskText('Local mock identity: $activeIdentity · SHOP-A owner USER-A · STAFF-A role $staffRole'),
                Wrap(children: [
                  action('Act as USER-A (local mock)', () => setState(() => activeIdentity = 'USER-A')),
                  action('Act as SHOP-A (local mock)', () => setState(() => activeIdentity = 'SHOP-A')),
                  action('Act as STAFF-A (local mock)', () => setState(() => activeIdentity = 'STAFF-A')),
                  action('List identities from API', loadIdentitiesFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Select personal via API', selectPersonalFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Select SHOP-A via API', selectShopFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Read owner setting via API', readOwnerSettingFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                ]),
                taskText('Server identities: ${apiIdentities.map((identity) { final item = identity as Map<String, dynamic>; return '${item['type']}:${item['id']} ${item['role'] ?? ''}'; }).join(' · ')}'),
                taskText(apiStatus),
              ]),
              taskCard('TASK-09', 'Product detail and contextual seller chat', [
                taskText('Local fixture PRODUCT-A · selected variant: $productVariant'),
                Wrap(children: [
                  action('Select Blue variant', () => setState(() => productVariant = 'blue')),
                  action('Select last-unit variant', () => setState(() => productVariant = 'last-unit')),
                  action('Load PRODUCT-A from API', loadListingFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Ask seller', () {
                    setState(() => productChatContext = 'PRODUCT-A:$productVariant');
                    pushRoute('Conversation:CONVO-A');
                  }),
                ]),
                if (apiListing != null) taskText('Server listing: ${apiListing!['title']} · seller ${apiListing!['sellerShopId']} · variants ${(apiListing!['variants'] as List<dynamic>? ?? []).map((variant) { final item = variant as Map<String, dynamic>; return '${item['label']} ${item['priceMinor']} ${item['currency']} stock ${item['availableStock']}'; }).join(' | ')}'),
                taskText('Conversation product context: ${productChatContext.isEmpty ? 'not opened' : productChatContext}'),
                taskText(apiStatus),
              ]),
              taskCard('TASK-10', 'Atomic inventory reservation under contention', [
                taskText('Use demo-token-user-b as buyer. demo-token-user-a owns SHOP-A and cannot reserve its own listing. POC-only 15-minute stock hold; it creates no order, checkout or payment.'),
                taskText(apiListing == null ? 'Load PRODUCT-A in TASK-09 to view canonical server stock.' : 'Server stock: ${(apiListing!['variants'] as List<dynamic>? ?? []).map((variant) { final item = variant as Map<String, dynamic>; return '${item['variantId']}: ${item['availableStock']}'; }).join(' · ')}'),
                Wrap(children: [
                  action('Reserve one unit via API', reserveStockFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Replay same reservation key', reserveStockFromApi, enabled: !apiBusy && apiReservationId.isNotEmpty),
                  action('Release inventory hold', releaseStockFromApi, enabled: !apiBusy && apiReservationId.isNotEmpty),
                  action('New reservation key', () => setState(() { apiReservationKey = 'flutter-reserve-${DateTime.now().microsecondsSinceEpoch}'; apiReservationId = ''; apiReservationStatus = 'Ready for a new inventory hold.'; })),
                ]),
                taskText(apiReservationStatus),
              ]),
              taskCard('TASK-11', 'Permission denial and revoked access', [
                taskText('Local mock RESOURCE-A visibility: ${privateAccess ? 'available' : 'revoked / hidden'} · API access: ${privateApiAccess ? 'granted' : 'not checked / revoked'}'),
                Wrap(children: [
                  action('Load private resource (local mock)', () => setState(() {
                    notice = privateAccess && session == MockSession.active ? 'Local mock resource visible.' : 'Local mock denied: active session and resource permission required.';
                  })),
                  action('Load PRIVATE-B from API', loadPrivateResourceFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Authorize subscription (check only)', authorizePrivateSubscriptionFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Revoke USER-A grant as owner', revokePrivateResourceFromApi, enabled: !apiBusy && apiTokenController.text.trim().isNotEmpty),
                  action('Try cached re-entry (local mock)', () => setState(() {
                    notice = privateAccess && session == MockSession.active ? 'Local mock resource remains visible.' : 'Local mock denied after revocation.';
                  })),
                ]),
                taskText('To revoke as owner, enter demo-token-user-b; switch back to demo-token-user-a and reload PRIVATE-B to verify server denial.'),
                taskText(apiStatus),
              ]),
              taskCard('TASK-12', 'Large text and accessible responsive controls', [
                taskText('Text scale: ${largeText ? '200%' : 'default'} · button labels are exposed to semantics.'),
                Wrap(children: [
                  action(largeText ? 'Restore default text' : 'Enable 200% text', () => setState(() => largeText = !largeText)),
                  action('Focus-safe composer example', () => setState(() => notice = 'Composer controls remain labelled and in scrollable content for keyboard/focus inspection.')),
                ]),
              ]),
              const Padding(
                padding: EdgeInsets.only(bottom: 24, top: 8),
                child: Text('Experimental task runner, not a complete production FYNX client. Record manual results and device/OS exactly; untested paths remain unverified.', style: TextStyle(fontSize: 12)),
              ),
            ],
          ),
        ),
      ),
      ),
    );
  }
}

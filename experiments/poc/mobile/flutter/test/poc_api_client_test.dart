import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:fynx_poc_flutter/poc_api_client.dart';

void main() {
  test('Flutter API client sends bearer auth and supports profile, post, notification and chat routes', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    final received = <String>[];

    server.listen((request) async {
      final bodyText = await utf8.decoder.bind(request).join();
      received.add('${request.method} ${request.uri.path} ${request.headers.value(HttpHeaders.authorizationHeader)}');

      request.response.headers.contentType = ContentType.json;
      request.response.headers.set('x-request-id', 'flutter-poc-test-request');

      if (request.uri.path == '/poc/profile/me' && request.method == 'GET') {
        request.response.write(jsonEncode({
          'userId': 'user-a',
          'bio': 'Synthetic profile',
          'updatedAt': '2026-12-09T00:00:00.000Z',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/profile/me' && request.method == 'PATCH') {
        final body = jsonDecode(bodyText) as Map<String, dynamic>;
        request.response.write(jsonEncode({
          'userId': 'user-a',
          'bio': body['bio'],
          'updatedAt': '2026-12-09T00:01:00.000Z',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/posts' && request.method == 'POST') {
        expect(request.headers.value('idempotency-key'), 'flutter-post-key');
        request.response.write(jsonEncode({
          'postId': 'post_flutter_1',
          'authorId': 'user-a',
          'body': 'Flutter API post',
          'mediaAssetIds': <String>[],
          'status': 'published',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/posts/post_flutter_1') {
        request.response.write(jsonEncode({
          'postId': 'post_flutter_1',
          'authorId': 'user-a',
          'body': 'Flutter API post',
          'mediaAssetIds': <String>[],
          'status': 'published',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/notifications/notification-a-1/target') {
        request.response.write(jsonEncode({
          'notificationId': 'notification-a-1',
          'target': {
            'type': 'conversation',
            'id': 'conversation-a-b',
            'route': '/poc/conversations/conversation-a-b',
          },
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/conversations/CONVO-A/messages' && request.method == 'POST') {
        final body = jsonDecode(bodyText) as Map<String, dynamic>;
        request.response.write(jsonEncode({
          'message': {
            'id': '41',
            'conversationId': 'CONVO-A',
            'senderId': 'user-a',
            'body': body['body'],
            'contextProductId': body['contextProductId'],
            'createdAt': '2026-12-09T00:02:00.000Z',
          },
          'duplicate': false,
        }));
      } else if (request.uri.path == '/poc/conversations/CONVO-A/messages' && request.method == 'GET') {
        expect(request.uri.queryParameters, {'afterId': '0', 'limit': '100'});
        request.response.write(jsonEncode({
          'messages': [
            {
              'id': '41',
              'conversationId': 'CONVO-A',
              'senderId': 'user-a',
              'body': 'Flutter API message',
              'contextProductId': null,
            },
          ],
        }));
      } else if (request.uri.path == '/poc/acting-identities') {
        request.response.write(jsonEncode({
          'identities': [
            {'type': 'personal', 'id': 'user-a'},
            {'type': 'shop', 'id': 'SHOP-A', 'role': 'OWNER'},
          ],
        }));
      } else if (request.uri.path == '/poc/acting-identity' && request.method == 'POST') {
        final body = jsonDecode(bodyText) as Map<String, dynamic>;
        request.response.write(jsonEncode({
          'identity': {
            'type': body['type'],
            'id': body['type'] == 'shop' ? body['shopId'] : 'user-a',
          },
          'actorId': 'user-a',
          'role': body['type'] == 'shop' ? 'OWNER' : 'PERSONAL',
          'capabilities': ['PROFILE_READ'],
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/shops/SHOP-A/settings/PAYOUT_SETTINGS') {
        request.response.write(jsonEncode({
          'shopId': 'SHOP-A',
          'settingKey': 'PAYOUT_SETTINGS',
          'value': {'mode': 'synthetic-test-only'},
        }));
      } else if (request.uri.path == '/poc/marketplace/listings/PRODUCT-A') {
        request.response.write(jsonEncode({
          'productId': 'PRODUCT-A',
          'sellerShopId': 'SHOP-A',
          'title': 'Synthetic blue jacket',
          'variants': [
            {'variantId': 'VARIANT-A-BLUE', 'label': 'Blue', 'priceMinor': 150000, 'currency': 'NGN', 'availableStock': 2},
          ],
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/marketplace/reservations' && request.method == 'POST') {
        expect(request.headers.value('idempotency-key'), 'flutter-reservation-key');
        final body = jsonDecode(bodyText) as Map<String, dynamic>;
        expect(body, {
          'productId': 'PRODUCT-A',
          'variantId': 'VARIANT-A-BLUE',
          'quantity': 1,
        });
        request.response.write(jsonEncode({
          'reservationId': 'reservation_flutter_1',
          'productId': 'PRODUCT-A',
          'variantId': 'VARIANT-A-BLUE',
          'quantity': 1,
          'status': 'RESERVED',
          'expiresAt': '2026-12-09T00:15:00.000Z',
          'availableStock': 1,
          'duplicate': false,
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/marketplace/reservations/reservation_flutter_1/release' && request.method == 'POST') {
        request.response.write(jsonEncode({
          'reservationId': 'reservation_flutter_1',
          'productId': 'PRODUCT-A',
          'variantId': 'VARIANT-A-BLUE',
          'quantity': 1,
          'status': 'RELEASED',
          'availableStock': 2,
          'duplicate': false,
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/users/user-b/private/PRIVATE-B') {
        request.response.write(jsonEncode({
          'ownerId': 'user-b',
          'resourceId': 'PRIVATE-B',
          'viewerId': 'user-a',
          'access': 'GRANTED_VIEWER',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/users/user-b/private/PRIVATE-B/subscription/authorize') {
        request.response.write(jsonEncode({
          'authorized': true,
          'transport': 'authorization-check-only',
          'viewerId': 'user-a',
        }));
      } else if (request.uri.path == '/poc/users/user-b/private/PRIVATE-B/grants/user-a/revoke' && request.method == 'POST') {
        request.response.write(jsonEncode({
          'revoked': true,
          'duplicate': false,
          'ownerId': 'user-b',
          'granteeId': 'user-a',
        }));
      } else if (request.uri.path == '/poc/media/assets' && request.method == 'POST') {
        expect(request.headers.value('idempotency-key'), 'flutter-media-key');
        final body = jsonDecode(bodyText) as Map<String, dynamic>;
        request.response.write(jsonEncode({
          'assetId': 'asset_flutter_1',
          'ownerId': 'user-a',
          'mediaType': body['mediaType'],
          'byteSize': body['byteSize'],
          'checksum': body['checksum'],
          'status': 'pending',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/media/assets/asset_flutter_1/complete' && request.method == 'POST') {
        request.response.write(jsonEncode({
          'assetId': 'asset_flutter_1',
          'status': 'uploaded',
          'synthetic': true,
        }));
      } else if (request.uri.path == '/poc/media/assets/asset_flutter_1') {
        request.response.write(jsonEncode({
          'assetId': 'asset_flutter_1',
          'ownerId': 'user-a',
          'status': 'uploaded',
          'checksum': 'a' * 64,
        }));
      } else {
        request.response.statusCode = HttpStatus.notFound;
        request.response.write(jsonEncode({'error': {'message': 'Unknown test route'}}));
      }
      await request.response.close();
    });

    final client = PocApiClient(
      baseUrl: 'http://127.0.0.1:${server.port}',
      token: 'demo-token-user-a',
    );
    try {
      final profile = await client.getProfile();
      expect(profile['userId'], 'user-a');

      final saved = await client.updateProfile('Updated by Flutter');
      expect(saved['bio'], 'Updated by Flutter');

      final post = await client.publishPost('flutter-post-key', 'Flutter API post');
      expect(post['postId'], 'post_flutter_1');
      final postRead = await client.readPost('post_flutter_1');
      expect(postRead['status'], 'published');

      final target = await client.resolveNotificationTarget('notification-a-1');
      expect((target['target'] as Map<String, dynamic>)['route'], '/poc/conversations/conversation-a-b');

      final sent = await client.sendMessage(
        conversationId: 'CONVO-A',
        idempotencyKey: 'flutter-message-key',
        body: 'Flutter API message',
        contextProductId: 'PRODUCT-A',
      );
      expect((sent['message'] as Map<String, dynamic>)['id'], '41');

      final history = await client.readMessages(conversationId: 'CONVO-A');
      expect((history['messages'] as List).length, 1);

      final identities = await client.listActingIdentities();
      expect((identities['identities'] as List).length, 2);
      final selected = await client.selectShopIdentity('SHOP-A');
      expect((selected['identity'] as Map<String, dynamic>)['id'], 'SHOP-A');
      final ownerSetting = await client.readOwnerSetting('SHOP-A', 'PAYOUT_SETTINGS');
      expect((ownerSetting['value'] as Map<String, dynamic>)['mode'], 'synthetic-test-only');

      final listing = await client.getMarketplaceListing('PRODUCT-A');
      expect(listing['productId'], 'PRODUCT-A');
      expect((listing['variants'] as List).length, 1);

      final reservation = await client.reserveInventory(
        productId: 'PRODUCT-A',
        variantId: 'VARIANT-A-BLUE',
        quantity: 1,
        idempotencyKey: 'flutter-reservation-key',
      );
      expect(reservation, containsPair('reservationId', 'reservation_flutter_1'));
      expect(reservation, containsPair('status', 'RESERVED'));
      final releasedReservation = await client.releaseInventory('reservation_flutter_1');
      expect(releasedReservation, containsPair('status', 'RELEASED'));

      final privateResource = await client.getPrivateResource('user-b', 'PRIVATE-B');
      expect(privateResource['access'], 'GRANTED_VIEWER');
      final subscription = await client.authorizePrivateSubscription('user-b', 'PRIVATE-B');
      expect(subscription['transport'], 'authorization-check-only');
      final revoked = await client.revokeViewerAccess(
        ownerId: 'user-b',
        resourceId: 'PRIVATE-B',
        granteeId: 'user-a',
        idempotencyKey: 'flutter-revoke-key',
      );
      expect(revoked['revoked'], true);

      final media = await client.registerMediaMetadata(
        idempotencyKey: 'flutter-media-key',
        mediaType: 'image',
        byteSize: 430080,
        checksum: 'a' * 64,
      );
      expect(media['assetId'], 'asset_flutter_1');
      final completedMedia = await client.completeMediaMetadata('asset_flutter_1');
      expect(completedMedia['status'], 'uploaded');
      final mediaReadBack = await client.getMediaMetadata('asset_flutter_1');
      expect(mediaReadBack['checksum'], 'a' * 64);

      expect(received, everyElement(contains('Bearer demo-token-user-a')));
    } finally {
      client.close();
      await server.close(force: true);
    }
  });

  test('Flutter API client exposes HTTP authorization failures as typed errors', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    server.listen((request) async {
      request.response.statusCode = HttpStatus.unauthorized;
      request.response.headers.contentType = ContentType.json;
      request.response.headers.set('x-request-id', 'request-401');
      request.response.write(jsonEncode({
        'error': {'message': 'Invalid, expired or revoked session'},
      }));
      await request.response.close();
    });

    final client = PocApiClient(
      baseUrl: 'http://127.0.0.1:${server.port}',
      token: 'demo-token-expired',
    );
    try {
      await expectLater(
        client.getProfile(),
        throwsA(
          isA<PocApiException>()
              .having((error) => error.status, 'status', 401)
              .having((error) => error.requestId, 'requestId', 'request-401'),
        ),
      );
    } finally {
      client.close();
      await server.close(force: true);
    }
  });

  test('Flutter API client rejects unsafe or incomplete API configuration', () {
    expect(
      () => PocApiClient(baseUrl: 'file:///tmp/api', token: 'token'),
      throwsA(isA<PocApiException>()),
    );
    expect(
      () => PocApiClient(baseUrl: 'http://localhost:4100', token: '  '),
      throwsA(isA<PocApiException>()),
    );
  });
}

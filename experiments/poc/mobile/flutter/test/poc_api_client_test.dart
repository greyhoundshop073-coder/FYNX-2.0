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

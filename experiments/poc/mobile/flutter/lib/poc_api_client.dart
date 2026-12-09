import 'dart:convert';
import 'dart:io';

class PocApiException implements Exception {
  const PocApiException(this.message, this.status, {this.requestId});

  final String message;
  final int status;
  final String? requestId;

  @override
  String toString() => requestId == null ? message : '$message (request $requestId)';
}

class PocApiClient {
  factory PocApiClient({
    required String baseUrl,
    required String token,
    HttpClient? httpClient,
  }) {
    final baseUri = _parseBaseUrl(baseUrl);
    final normalizedToken = token.trim();
    if (normalizedToken.isEmpty) {
      throw const PocApiException('Enter the synthetic POC session token.', 0);
    }
    return PocApiClient._(
      baseUri,
      normalizedToken,
      httpClient ?? HttpClient(),
    );
  }

  PocApiClient._(this._baseUri, this._token, this._httpClient);

  final Uri _baseUri;
  final String _token;
  final HttpClient _httpClient;

  static Uri _parseBaseUrl(String value) {
    final parsed = Uri.tryParse(value.trim());
    if (parsed == null ||
        (parsed.scheme != 'http' && parsed.scheme != 'https') ||
        parsed.host.isEmpty ||
        parsed.userInfo.isNotEmpty ||
        (parsed.path.isNotEmpty && parsed.path != '/')) {
      throw const PocApiException('Enter a valid HTTP or HTTPS API base URL without a path.', 0);
    }
    return parsed.replace(path: '', query: null, fragment: null);
  }

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Map<String, Object?>? body,
    Map<String, String>? query,
    String? idempotencyKey,
  }) async {
    final uri = _baseUri.replace(
      path: path,
      queryParameters: query == null || query.isEmpty ? null : query,
    );

    try {
      final request = await _httpClient.openUrl(method, uri);
      request.headers.set(HttpHeaders.acceptHeader, 'application/json');
      request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $_token');
      if (idempotencyKey != null && idempotencyKey.trim().isNotEmpty) {
        request.headers.set('idempotency-key', idempotencyKey.trim());
      }
      if (body != null) {
        request.headers.contentType = ContentType.json;
        request.write(jsonEncode(body));
      }

      final response = await request.close();
      final requestId = response.headers.value('x-request-id');
      final raw = await utf8.decoder.bind(response).join();
      Object? decoded;
      if (raw.isNotEmpty) {
        try {
          decoded = jsonDecode(raw);
        } on FormatException {
          decoded = null;
        }
      }

      if (response.statusCode < 200 || response.statusCode >= 300) {
        final root = decoded is Map<String, dynamic> ? decoded : <String, dynamic>{};
        final nested = root['error'] is Map<String, dynamic>
            ? root['error'] as Map<String, dynamic>
            : root;
        final message = nested['message'] is String
            ? nested['message'] as String
            : nested['reason'] is String
                ? 'Request rejected: ${nested['reason']}'
                : 'POC API request failed (HTTP ${response.statusCode}).';
        throw PocApiException(message, response.statusCode, requestId: requestId);
      }

      if (decoded is! Map<String, dynamic>) {
        throw PocApiException(
          'The POC API returned an invalid response.',
          response.statusCode,
          requestId: requestId,
        );
      }
      return decoded;
    } on PocApiException {
      rethrow;
    } on SocketException {
      throw const PocApiException('Could not reach the POC API. Check the server address and network.', 0);
    } on HttpException {
      throw const PocApiException('The POC API connection failed. Check the server and try again.', 0);
    } on FormatException {
      throw const PocApiException('The POC API response could not be decoded.', 0);
    }
  }

  Future<Map<String, dynamic>> getProfile() =>
      _request('GET', '/poc/profile/me');

  Future<Map<String, dynamic>> updateProfile(String bio) =>
      _request('PATCH', '/poc/profile/me', body: {'bio': bio});

  Future<Map<String, dynamic>> publishPost(String idempotencyKey, String body) =>
      _request(
        'POST',
        '/poc/posts',
        body: {'body': body},
        idempotencyKey: idempotencyKey,
      );

  Future<Map<String, dynamic>> readPost(String postId) =>
      _request('GET', '/poc/posts/${Uri.encodeComponent(postId)}');

  Future<Map<String, dynamic>> resolveNotificationTarget(String notificationId) =>
      _request(
        'GET',
        '/poc/notifications/${Uri.encodeComponent(notificationId)}/target',
      );

  Future<Map<String, dynamic>> sendMessage({
    required String conversationId,
    required String idempotencyKey,
    required String body,
    String? contextProductId,
  }) =>
      _request(
        'POST',
        '/poc/conversations/${Uri.encodeComponent(conversationId)}/messages',
        body: {
          'idempotencyKey': idempotencyKey,
          'body': body,
          if (contextProductId != null) 'contextProductId': contextProductId,
        },
      );

  Future<Map<String, dynamic>> readMessages({
    required String conversationId,
    int afterId = 0,
    int limit = 100,
  }) =>
      _request(
        'GET',
        '/poc/conversations/${Uri.encodeComponent(conversationId)}/messages',
        query: {'afterId': '$afterId', 'limit': '$limit'},
      );

  Future<Map<String, dynamic>> listActingIdentities() =>
      _request('GET', '/poc/acting-identities');

  Future<Map<String, dynamic>> selectPersonalIdentity() =>
      _request('POST', '/poc/acting-identity', body: {'type': 'personal'});

  Future<Map<String, dynamic>> selectShopIdentity(String shopId) =>
      _request(
        'POST',
        '/poc/acting-identity',
        body: {'type': 'shop', 'shopId': shopId},
      );

  Future<Map<String, dynamic>> readOwnerSetting(String shopId, String settingKey) =>
      _request(
        'GET',
        '/poc/shops/${Uri.encodeComponent(shopId)}/settings/${Uri.encodeComponent(settingKey)}',
      );

  Future<Map<String, dynamic>> getMarketplaceListing(String productId) =>
      _request(
        'GET',
        '/poc/marketplace/listings/${Uri.encodeComponent(productId)}',
      );

  Future<Map<String, dynamic>> reserveInventory({
    required String productId,
    required String variantId,
    required int quantity,
    required String idempotencyKey,
  }) =>
      _request(
        'POST',
        '/poc/marketplace/reservations',
        body: {
          'productId': productId,
          'variantId': variantId,
          'quantity': quantity,
        },
        idempotencyKey: idempotencyKey,
      );

  Future<Map<String, dynamic>> releaseInventory(String reservationId) =>
      _request(
        'POST',
        '/poc/marketplace/reservations/${Uri.encodeComponent(reservationId)}/release',
        body: <String, Object?>{},
      );

  Future<Map<String, dynamic>> getPrivateResource(String ownerId, String resourceId) =>
      _request(
        'GET',
        '/poc/users/${Uri.encodeComponent(ownerId)}/private/${Uri.encodeComponent(resourceId)}',
      );

  Future<Map<String, dynamic>> authorizePrivateSubscription(String ownerId, String resourceId) =>
      _request(
        'GET',
        '/poc/users/${Uri.encodeComponent(ownerId)}/private/${Uri.encodeComponent(resourceId)}/subscription/authorize',
      );

  Future<Map<String, dynamic>> revokeViewerAccess({
    required String ownerId,
    required String resourceId,
    required String granteeId,
    required String idempotencyKey,
  }) =>
      _request(
        'POST',
        '/poc/users/${Uri.encodeComponent(ownerId)}/private/${Uri.encodeComponent(resourceId)}/grants/${Uri.encodeComponent(granteeId)}/revoke',
        body: {'idempotencyKey': idempotencyKey},
      );

  Future<Map<String, dynamic>> registerMediaMetadata({
    required String idempotencyKey,
    required String mediaType,
    required int byteSize,
    required String checksum,
  }) =>
      _request(
        'POST',
        '/poc/media/assets',
        body: {
          'mediaType': mediaType,
          'byteSize': byteSize,
          'checksum': checksum,
        },
        idempotencyKey: idempotencyKey,
      );

  Future<Map<String, dynamic>> completeMediaMetadata(String assetId) =>
      _request(
        'POST',
        '/poc/media/assets/${Uri.encodeComponent(assetId)}/complete',
        body: <String, Object?>{},
      );

  Future<Map<String, dynamic>> getMediaMetadata(String assetId) =>
      _request(
        'GET',
        '/poc/media/assets/${Uri.encodeComponent(assetId)}',
      );

  void close() => _httpClient.close(force: true);
}

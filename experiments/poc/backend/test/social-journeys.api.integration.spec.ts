import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { completeMediaMetadata as completeExpoMedia, getMediaMetadata as readExpoMedia, registerMediaMetadata as registerExpoMedia } from '../../mobile/expo/src/api/commerce';
import { publishPost as publishExpoPost, readPost as readExpoPost, resolveNotificationTarget as resolveExpoNotificationTarget } from '../../mobile/expo/src/api/social';

/**
 * TASK-04 (media upload), TASK-05 (post publication) and TASK-07 (notification
 * target resolution) against a real PostgreSQL database.
 *
 * These journeys were previously unverifiable in this environment because their
 * only evidence would have been a native mobile build. The server half is what
 * can be proven here: owner-scoped media registration, idempotent publication
 * with exactly one canonical outcome, and authoritative target resolution.
 */
describe('TASK-04/05/07 social journey API', () => {
  let app: INestApplication | undefined;
  let pool: Pool;
  let baseUrl: string;
  const previousSocialSchema = process.env.POC_SOCIAL_SCHEMA;
  const schema = `fynx_social_api_${process.pid}_${Date.now()}`;
  const s = `"${schema}"`;
  const tokenHash = (token: string) => createHash('sha256').update(token, 'utf8').digest('hex');
  const checksumFor = (seed: string) => createHash('sha256').update(seed, 'utf8').digest('hex');

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing TASK-04/05/07 integration tests outside isolated POC PostgreSQL');
    }
    process.env.POC_SOCIAL_SCHEMA = schema;
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 6 });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '0.0.0.0');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 25_000);

  afterAll(async () => {
    if (app) await app.close();
    if (pool) {
      await pool.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`).catch(() => undefined);
      await pool.end();
    }
    if (previousSocialSchema === undefined) delete process.env.POC_SOCIAL_SCHEMA;
    else process.env.POC_SOCIAL_SCHEMA = previousSocialSchema;
  });

  beforeEach(async () => {
    await pool.query(
      `UPDATE public.fynx_poc_sessions
          SET revoked = false, revoked_at = NULL
        WHERE token_hash = ANY($1::text[])`,
      [[tokenHash('demo-token-user-a'), tokenHash('demo-token-user-b')]],
    );
    await pool.query(`DELETE FROM ${s}."fynx_poc_post_media"`);
    await pool.query(`DELETE FROM ${s}."fynx_poc_posts"`);
    await pool.query(`DELETE FROM ${s}."fynx_poc_media_assets"`);
    await pool.query(`DELETE FROM ${s}."fynx_poc_idempotency"`);
  });

  async function call(
    method: 'GET' | 'POST',
    path: string,
    options: { token?: string; body?: unknown; idempotencyKey?: string } = {},
  ): Promise<Response> {
    const headers: Record<string, string> = {};
    if (options.token) headers.authorization = `Bearer ${options.token}`;
    if (options.idempotencyKey) headers['idempotency-key'] = options.idempotencyKey;
    if (options.body !== undefined) headers['content-type'] = 'application/json';
    return fetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  }

  const assetBody = (overrides: Record<string, unknown> = {}) => ({
    mediaType: 'image',
    byteSize: 2048,
    checksum: checksumFor('synthetic-image'),
    ...overrides,
  });

  async function registerAsset(
    token = 'demo-token-user-a',
    key = `media-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    body: Record<string, unknown> = assetBody(),
  ) {
    return call('POST', '/poc/media/assets', { token, body, idempotencyKey: key });
  }

  async function uploadedAsset(token = 'demo-token-user-a') {
    const created = await registerAsset(token);
    expect(created.status).toBe(201);
    const asset = (await created.json()) as { assetId: string };
    const completed = await call('POST', `/poc/media/assets/${asset.assetId}/complete`, { token });
    expect(completed.status).toBe(200);
    return asset.assetId;
  }

  // -------------------------------------------------------------- TASK-04

  it('registers an upload as pending, completes it, and returns server state afterwards', async () => {
    const created = await registerAsset('demo-token-user-a', 'media-key-happy-0001');
    expect(created.status).toBe(201);
    const asset = (await created.json()) as Record<string, unknown>;
    expect(asset).toMatchObject({
      ownerId: 'user-a',
      mediaType: 'image',
      byteSize: 2048,
      checksum: checksumFor('synthetic-image'),
      status: 'pending',
      synthetic: true,
    });
    expect(String(asset.assetId)).toMatch(/^asset_[0-9a-f-]{36}$/);

    const completed = await call('POST', `/poc/media/assets/${String(asset.assetId)}/complete`, {
      token: 'demo-token-user-a',
    });
    expect(completed.status).toBe(200);
    await expect(completed.json()).resolves.toMatchObject({ assetId: asset.assetId, status: 'uploaded' });

    const readBack = await call('GET', `/poc/media/assets/${String(asset.assetId)}`, {
      token: 'demo-token-user-a',
    });
    expect(readBack.status).toBe(200);
    await expect(readBack.json()).resolves.toMatchObject({ assetId: asset.assetId, status: 'uploaded' });
  });

  it('treats an upload registration replay as one asset, and a reused key with new data as a conflict', async () => {
    const key = 'media-key-replay-0002';
    const first = await registerAsset('demo-token-user-a', key);
    const second = await registerAsset('demo-token-user-a', key);
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const firstAsset = (await first.json()) as { assetId: string };
    const secondAsset = (await second.json()) as { assetId: string };
    expect(secondAsset.assetId).toBe(firstAsset.assetId);

    const stored = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_media_assets"`);
    expect(stored.rows[0].total).toBe(1);

    const reused = await registerAsset('demo-token-user-a', key, assetBody({ byteSize: 4096 }));
    expect(reused.status).toBe(409);
    await expect(reused.json()).resolves.toMatchObject({
      error: { code: 'conflict', reason: 'IDEMPOTENCY_KEY_REUSED' },
    });
  });

  it('is retry-safe when completion is called twice', async () => {
    const created = await registerAsset('demo-token-user-a', 'media-key-retry-0003');
    const asset = (await created.json()) as { assetId: string };

    const first = await call('POST', `/poc/media/assets/${asset.assetId}/complete`, { token: 'demo-token-user-a' });
    const second = await call('POST', `/poc/media/assets/${asset.assetId}/complete`, { token: 'demo-token-user-a' });
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const firstBody = (await first.json()) as { status: string };
    const secondBody = (await second.json()) as { status: string };
    expect(firstBody.status).toBe('uploaded');
    expect(secondBody.status).toBe('uploaded');
  });

  it('hides another user asset behind a not-found response instead of a forbidden one', async () => {
    const created = await registerAsset('demo-token-user-a', 'media-key-owner-0004');
    const asset = (await created.json()) as { assetId: string };

    const foreignComplete = await call('POST', `/poc/media/assets/${asset.assetId}/complete`, {
      token: 'demo-token-user-b',
    });
    expect(foreignComplete.status).toBe(404);
    await expect(foreignComplete.json()).resolves.toMatchObject({
      error: { code: 'not_found', reason: 'MEDIA_ASSET_NOT_FOUND' },
    });

    const foreignRead = await call('GET', `/poc/media/assets/${asset.assetId}`, { token: 'demo-token-user-b' });
    expect(foreignRead.status).toBe(404);

    const missingRead = await call('GET', '/poc/media/assets/asset_00000000-0000-0000-0000-000000000000', {
      token: 'demo-token-user-b',
    });
    expect(missingRead.status).toBe(404);

    // The owner is unaffected by the rejected attempts.
    const ownerRead = await call('GET', `/poc/media/assets/${asset.assetId}`, { token: 'demo-token-user-a' });
    expect(ownerRead.status).toBe(200);
  });

  it('runs the Expo TASK-04 media metadata client without claiming binary upload', async () => {
    const registered = await registerExpoMedia(
      baseUrl,
      'demo-token-user-a',
      'expo-media-client-register-0001',
      { mediaType: 'image', byteSize: 430080, checksum: 'a'.repeat(64) },
    );
    expect(registered).toMatchObject({
      ownerId: 'user-a',
      mediaType: 'image',
      byteSize: 430080,
      status: 'pending',
      synthetic: true,
    });

    const assetId = String(registered.assetId);
    const completed = await completeExpoMedia(baseUrl, 'demo-token-user-a', assetId);
    expect(completed).toMatchObject({ assetId, status: 'uploaded', synthetic: true });

    const readBack = await readExpoMedia(baseUrl, 'demo-token-user-a', assetId);
    expect(readBack).toMatchObject({ assetId, status: 'uploaded', checksum: 'a'.repeat(64) });
    // This endpoint advances synthetic metadata state only; no binary/object-storage transfer occurs.
  });

  it('rejects missing idempotency keys and invalid media metadata with field errors', async () => {
    const noKey = await call('POST', '/poc/media/assets', { token: 'demo-token-user-a', body: assetBody() });
    expect(noKey.status).toBe(400);
    await expect(noKey.json()).resolves.toMatchObject({
      error: { code: 'bad_request', fieldErrors: { 'Idempotency-Key': expect.any(String) } },
    });

    const invalidBodies: Record<string, unknown>[] = [
      { mediaType: 'audio', byteSize: 10, checksum: checksumFor('x') },
      { mediaType: 'image', byteSize: 0, checksum: checksumFor('x') },
      { mediaType: 'image', byteSize: 30 * 1024 * 1024, checksum: checksumFor('x') },
      { mediaType: 'image', byteSize: 10, checksum: 'not-a-checksum' },
      { mediaType: 'image', byteSize: 10, checksum: checksumFor('x'), ownerId: 'user-b' },
    ];
    for (const [index, body] of invalidBodies.entries()) {
      const response = await registerAsset('demo-token-user-a', `media-key-invalid-${index}`, body);
      expect(response.status).toBe(400);
    }

    const stored = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_media_assets"`);
    expect(stored.rows[0].total).toBe(0);
  });

  it('requires a valid session for every media route', async () => {
    expect((await call('POST', '/poc/media/assets', { body: assetBody(), idempotencyKey: 'media-key-noauth' })).status).toBe(401);
    expect((await call('POST', '/poc/media/assets/asset_x/complete')).status).toBe(401);
    expect((await call('GET', '/poc/media/assets/asset_x')).status).toBe(401);
  });

  // -------------------------------------------------------------- TASK-05

  it('publishes a post with owned media and keeps exactly one canonical row per idempotency key', async () => {
    const assetId = await uploadedAsset('demo-token-user-a');
    const key = 'post-key-publish-0001';
    const body = { body: 'Synthetic POC post with one photo', mediaAssetIds: [assetId] };

    const first = await call('POST', '/poc/posts', { token: 'demo-token-user-a', body, idempotencyKey: key });
    expect(first.status).toBe(201);
    const published = (await first.json()) as Record<string, unknown>;
    expect(published).toMatchObject({
      authorId: 'user-a',
      body: 'Synthetic POC post with one photo',
      mediaAssetIds: [assetId],
      status: 'published',
      synthetic: true,
    });

    const replay = await call('POST', '/poc/posts', { token: 'demo-token-user-a', body, idempotencyKey: key });
    expect(replay.status).toBe(201);
    await expect(replay.json()).resolves.toMatchObject({ postId: published.postId });

    const posts = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_posts"`);
    expect(posts.rows[0].total).toBe(1);
    const links = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_post_media"`);
    expect(links.rows[0].total).toBe(1);

    const readBack = await call('GET', `/poc/posts/${String(published.postId)}`, { token: 'demo-token-user-a' });
    expect(readBack.status).toBe(200);
    await expect(readBack.json()).resolves.toMatchObject({ postId: published.postId, mediaAssetIds: [assetId] });
  });

  it('runs the Expo TASK-05 API client against the authenticated post publication and read-back journey', async () => {
    const key = 'expo-client-post-0001';
    const created = await publishExpoPost(
      baseUrl,
      'demo-token-user-a',
      key,
      'Published through the Expo mobile API client',
    );
    expect(created).toMatchObject({
      authorId: 'user-a',
      body: 'Published through the Expo mobile API client',
      status: 'published',
      synthetic: true,
    });

    const replay = await publishExpoPost(
      baseUrl,
      'demo-token-user-a',
      key,
      'Published through the Expo mobile API client',
    );
    expect(replay.postId).toBe(created.postId);

    const readBack = await readExpoPost(baseUrl, 'demo-token-user-a', created.postId);
    expect(readBack.body).toBe('Published through the Expo mobile API client');
    expect(readBack.postId).toBe(created.postId);

    const count = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_posts"`);
    expect(count.rows[0].total).toBe(1);
  });

  it('rejects a reused publish key with a different body and never creates a second post', async () => {
    const key = 'post-key-conflict-0002';
    const first = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: 'First synthetic body' },
      idempotencyKey: key,
    });
    expect(first.status).toBe(201);

    const conflicting = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: 'Different synthetic body' },
      idempotencyKey: key,
    });
    expect(conflicting.status).toBe(409);
    await expect(conflicting.json()).resolves.toMatchObject({
      error: { code: 'conflict', reason: 'IDEMPOTENCY_KEY_REUSED' },
    });

    const posts = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_posts"`);
    expect(posts.rows[0].total).toBe(1);
  });

  it('refuses attachments that are unowned or not yet uploaded', async () => {
    const pendingAsset = await registerAsset('demo-token-user-a', 'media-key-pending-0005');
    const pendingId = ((await pendingAsset.json()) as { assetId: string }).assetId;
    const foreignAssetId = await uploadedAsset('demo-token-user-b');

    const pendingAttempt = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: 'Synthetic post with a pending upload', mediaAssetIds: [pendingId] },
      idempotencyKey: 'post-key-pending-0003',
    });
    expect(pendingAttempt.status).toBe(400);

    const foreignAttempt = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: 'Synthetic post with another user asset', mediaAssetIds: [foreignAssetId] },
      idempotencyKey: 'post-key-foreign-0004',
    });
    expect(foreignAttempt.status).toBe(400);

    const posts = await pool.query(`SELECT count(*)::int AS total FROM ${s}."fynx_poc_posts"`);
    expect(posts.rows[0].total).toBe(0);
  });

  it('enforces post text limits in code points and rejects unknown fields', async () => {
    const atLimit = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: '😀'.repeat(2000) },
      idempotencyKey: 'post-key-limit-0005',
    });
    expect(atLimit.status).toBe(201);

    const overLimit = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: '😀'.repeat(2001) },
      idempotencyKey: 'post-key-limit-0006',
    });
    expect(overLimit.status).toBe(400);
    await expect(overLimit.json()).resolves.toMatchObject({
      error: { code: 'bad_request', fieldErrors: { body: expect.any(String) } },
    });

    const injectedOwner = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: 'Synthetic body', authorId: 'user-b' },
      idempotencyKey: 'post-key-owner-0007',
    });
    expect(injectedOwner.status).toBe(400);

    const blank = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: '   ' },
      idempotencyKey: 'post-key-blank-0008',
    });
    expect(blank.status).toBe(400);
  });

  it('keeps SQL-like post text inert and never lets one user read another user post', async () => {
    const text = `<script>alert('x')</script> ' OR 1=1 --`;
    const created = await call('POST', '/poc/posts', {
      token: 'demo-token-user-a',
      body: { body: text },
      idempotencyKey: 'post-key-inert-0009',
    });
    expect(created.status).toBe(201);
    const post = (await created.json()) as { postId: string; body: string };
    expect(post.body).toBe(text);

    const stored = await pool.query(`SELECT body FROM ${s}."fynx_poc_posts" WHERE post_id = $1`, [post.postId]);
    expect(stored.rows[0].body).toBe(text);

    const foreignRead = await call('GET', `/poc/posts/${post.postId}`, { token: 'demo-token-user-b' });
    expect(foreignRead.status).toBe(404);
  });

  // -------------------------------------------------------------- TASK-07

  it('resolves a notification target for its recipient with a server-supplied route', async () => {
    const response = await call('GET', '/poc/notifications/notification-a-1/target', { token: 'demo-token-user-a' });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      notificationId: 'notification-a-1',
      target: {
        type: 'conversation',
        id: 'conversation-a-b',
        route: '/poc/conversations/conversation-a-b',
      },
      synthetic: true,
    });
  });

  it('runs the Expo TASK-07 notification target client with recipient-scoped authorization', async () => {
    const target = await resolveExpoNotificationTarget(
      baseUrl,
      'demo-token-user-a',
      'notification-a-1',
    );
    expect(target).toMatchObject({
      notificationId: 'notification-a-1',
      target: {
        type: 'conversation',
        id: 'conversation-a-b',
        route: '/poc/conversations/conversation-a-b',
      },
      synthetic: true,
    });

    await expect(resolveExpoNotificationTarget(
      baseUrl,
      'demo-token-user-b',
      'notification-a-1',
    )).rejects.toMatchObject({
      name: 'SocialApiError',
      status: 404,
    });
  });

  it('does not resolve a notification that belongs to another recipient', async () => {
    const foreign = await call('GET', '/poc/notifications/notification-a-1/target', { token: 'demo-token-user-b' });
    expect(foreign.status).toBe(404);
    await expect(foreign.json()).resolves.toMatchObject({
      error: { code: 'not_found', reason: 'NOTIFICATION_NOT_FOUND' },
    });

    const unknown = await call('GET', '/poc/notifications/notification-missing/target', { token: 'demo-token-user-a' });
    expect(unknown.status).toBe(404);

    expect((await call('GET', '/poc/notifications/notification-a-1/target')).status).toBe(401);
  });
});

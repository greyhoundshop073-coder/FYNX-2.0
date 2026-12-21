import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../../src/app.factory';
import { DatabaseService } from '../../src/platform/database/database.service';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;
let http: ReturnType<INestApplication['getHttpServer']>;

beforeAll(async () => {
  app = await createApp();
  await app.init();
  http = app.getHttpServer();
  database = app.get(DatabaseService);
  await database.migrate();
});

afterAll(async () => {
  await app.close();
});

describe('P3 Marketplace catalogue', () => {
  it('returns real published listings only for verified shops and filters by query/category', async () => {
    const password = 'correct horse battery';
    const sellerEmail = 'market-seller-' + randomUUID() + '@example.test';
    const buyerEmail = 'market-buyer-' + randomUUID() + '@example.test';
    let sellerId: string | undefined;
    let buyerId: string | undefined;
    let shopId: string | undefined;
    let mediaId: string | undefined;
    let publishedId: string | undefined;
    try {
      const seller = await request(http).post('/api/v1/identity/register').send({ email: sellerEmail, password }).expect(201);
      sellerId = seller.body.data.user.id as string;
      const buyer = await request(http).post('/api/v1/identity/register').send({ email: buyerEmail, password }).expect(201);
      buyerId = buyer.body.data.user.id as string;
      const buyerToken = buyer.body.data.accessToken as string;

      shopId = randomUUID();
      await database.query(
        'INSERT INTO marketplace_shops (id, owner_user_id, shop_name, slug, category_slug, location, verification_state) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [shopId, sellerId, 'Verified Wardrobe', 'verified-wardrobe-' + shopId.slice(0, 8), 'fashion', 'Port Harcourt', 'verified'],
      );
      mediaId = randomUUID();
      await database.query(
        'INSERT INTO media_assets (id, owner_user_id, storage_provider, object_key, purpose, media_kind, content_type, declared_size_bytes, expected_checksum_sha256, size_bytes, checksum_sha256, status, upload_expires_at) ' +
        "VALUES ($1,$2,'cloudflare-r2',$3,'marketplace_listing','image','image/jpeg',16,$4,16,$4,'ready',now()+interval '1 hour')",
        [mediaId, sellerId, 'media/test/' + mediaId, 'a'.repeat(64)],
      );
      publishedId = randomUUID();
      await database.query(
        'INSERT INTO marketplace_products (id, shop_id, title, description, category_slug, price_minor, currency, condition, stock_quantity, media_asset_ids, status) ' +
        'VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::uuid[],$11)',
        [publishedId, shopId, 'Linen Jacket', 'Lightweight everyday jacket', 'fashion', '1250000', 'NGN', 'new', 4, [mediaId], 'published'],
      );

      const categories = await request(http).get('/api/v1/marketplace/categories')
        .set('Authorization', 'Bearer ' + buyerToken).expect(200);
      expect(categories.body.data.items.find((item: { id: string }) => item.id === 'fashion').productCount).toBe(1);

      const filtered = await request(http).get('/api/v1/marketplace/products?category=fashion&q=linen')
        .set('Authorization', 'Bearer ' + buyerToken).expect(200);
      expect(filtered.body.data.items).toHaveLength(1);
      expect(filtered.body.data.items[0]).toMatchObject({
        id: publishedId,
        title: 'Linen Jacket',
        priceMinor: '1250000',
        currency: 'NGN',
        stockQuantity: 4,
        seller: { userId: sellerId, shopName: 'Verified Wardrobe', verificationState: 'verified' },
      });

      await database.query('UPDATE marketplace_shops SET verification_state = $2 WHERE id = $1', [shopId, 'pending']);
      const hidden = await request(http).get('/api/v1/marketplace/products')
        .set('Authorization', 'Bearer ' + buyerToken).expect(200);
      expect(hidden.body.data.items).toHaveLength(0);
      await request(http).get('/api/v1/marketplace/products/' + publishedId)
        .set('Authorization', 'Bearer ' + buyerToken).expect(404);
    } finally {
      if (shopId) await database.query('DELETE FROM marketplace_products WHERE shop_id = $1', [shopId]);
      if (mediaId) await database.query('DELETE FROM media_assets WHERE id = $1', [mediaId]);
      if (shopId) await database.query('DELETE FROM marketplace_shops WHERE id = $1', [shopId]);
      if (sellerId) await database.query('DELETE FROM identity_users WHERE id = $1', [sellerId]);
      if (buyerId) await database.query('DELETE FROM identity_users WHERE id = $1', [buyerId]);
    }
  });

  it('rejects invalid categories instead of silently returning an unfiltered catalogue', async () => {
    const email = 'market-invalid-' + randomUUID() + '@example.test';
    let userId: string | undefined;
    try {
      const account = await request(http).post('/api/v1/identity/register')
        .send({ email, password: 'correct horse battery' }).expect(201);
      userId = account.body.data.user.id as string;
      await request(http).get('/api/v1/marketplace/products?category=not-real')
        .set('Authorization', 'Bearer ' + (account.body.data.accessToken as string)).expect(422);
    } finally {
      if (userId) await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
    }
  });

  it('supports seller onboarding, owned drafts and publication only after shop and media approval', async () => {
    const email = 'market-seller-flow-' + randomUUID() + '@example.test';
    let userId: string | undefined;
    let shopId: string | undefined;
    let firstProductId: string | undefined;
    let productId: string | undefined;
    let mediaId: string | undefined;
    try {
      const account = await request(http).post('/api/v1/identity/register')
        .send({ email, password: 'correct horse battery' }).expect(201);
      userId = account.body.data.user.id as string;
      const token = account.body.data.accessToken as string;
      const auth = { Authorization: 'Bearer ' + token };

      const emptyShop = await request(http).get('/api/v1/marketplace/seller/shop').set(auth).expect(200);
      expect(emptyShop.body.data.shop).toBeNull();

      const createdShop = await request(http).post('/api/v1/marketplace/seller/shop').set(auth)
        .send({ shopName: 'River Style', category: 'fashion', description: 'Everyday clothing', location: 'Port Harcourt' })
        .expect(201);
      shopId = createdShop.body.data.shop.id as string;
      expect(createdShop.body.data.shop).toMatchObject({
        shopName: 'River Style',
        category: { id: 'fashion' },
        verificationState: 'pending',
      });

      const blockedDuplicate = await request(http).post('/api/v1/marketplace/seller/shop').set(auth)
        .send({ shopName: 'Second Shop', category: 'beauty' }).expect(409);
      expect(blockedDuplicate.body.error.code).toBe('CONFLICT');

      const draft = await request(http).post('/api/v1/marketplace/seller/products').set(auth)
        .send({
          title: 'Linen Shirt',
          description: 'Breathable everyday shirt',
          category: 'fashion',
          priceMinor: '950000',
          stockQuantity: 12,
          condition: 'new',
          mediaAssetIds: [],
        }).expect(201);
      firstProductId = draft.body.data.product.id as string;
      expect(draft.body.data.product).toMatchObject({ title: 'Linen Shirt', status: 'draft', priceMinor: '950000' });

      await request(http).post('/api/v1/marketplace/seller/products/' + firstProductId + '/publish')
        .set(auth).expect(403);
      const sellerProducts = await request(http).get('/api/v1/marketplace/seller/products').set(auth).expect(200);
      expect(sellerProducts.body.data.items.some((item: { id: string }) => item.id === firstProductId)).toBe(true);

      await database.query('UPDATE marketplace_shops SET verification_state = $2 WHERE id = $1', [shopId, 'verified']);
      mediaId = randomUUID();
      await database.query(
        'INSERT INTO media_assets (id, owner_user_id, storage_provider, object_key, purpose, media_kind, content_type, declared_size_bytes, expected_checksum_sha256, size_bytes, checksum_sha256, status, upload_expires_at) ' +
        "VALUES ($1,$2,'cloudflare-r2',$3,'marketplace_listing','image','image/jpeg',16,$4,16,$4,'ready',now()+interval '1 hour')",
        [mediaId, userId, 'media/test/' + mediaId, 'b'.repeat(64)],
      );
      const publishableDraft = await request(http).post('/api/v1/marketplace/seller/products').set(auth)
        .send({
          title: 'Canvas Tote',
          description: 'Reusable canvas tote bag',
          category: 'fashion',
          priceMinor: '150000',
          stockQuantity: 6,
          condition: 'new',
          mediaAssetIds: [mediaId],
        }).expect(201);
      productId = publishableDraft.body.data.product.id as string;
      const published = await request(http).post('/api/v1/marketplace/seller/products/' + productId + '/publish')
        .set(auth).expect(201);
      expect(published.body.data.product.status).toBe('published');

      const publicListing = await request(http).get('/api/v1/marketplace/products/' + productId).set(auth).expect(200);
      expect(publicListing.body.data.title).toBe('Canvas Tote');
      // A private image link must never be issued for a media ID not attached to this public listing.
      await request(http).get('/api/v1/marketplace/products/' + productId + '/media/' + randomUUID())
        .set(auth).expect(404);
      const unlisted = await request(http).post('/api/v1/marketplace/seller/products/' + productId + '/unlist')
        .set(auth).expect(201);
      expect(unlisted.body.data.product.status).toBe('unlisted');
      await request(http).get('/api/v1/marketplace/products/' + productId).set(auth).expect(404);
    } finally {
      if (shopId) await database.query('DELETE FROM marketplace_products WHERE shop_id = $1', [shopId]);
      if (mediaId) await database.query('DELETE FROM media_assets WHERE id = $1', [mediaId]);
      if (shopId) await database.query('DELETE FROM marketplace_shops WHERE id = $1', [shopId]);
      if (userId) await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
    }
  });
});

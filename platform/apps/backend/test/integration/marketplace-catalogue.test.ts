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
      publishedId = randomUUID();
      await database.query(
        'INSERT INTO marketplace_products (id, shop_id, title, description, category_slug, price_minor, currency, condition, stock_quantity, media_asset_ids, status) ' +
        'VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::uuid[],$11)',
        [publishedId, shopId, 'Linen Jacket', 'Lightweight everyday jacket', 'fashion', '1250000', 'NGN', 'new', 4, [randomUUID()], 'published'],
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
});

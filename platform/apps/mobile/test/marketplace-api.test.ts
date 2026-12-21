import { describe, expect, it, vi } from 'vitest';
import {
  listMarketplaceCategories,
  listMarketplaceProducts,
  MarketplaceApiError,
} from '../src/api/marketplace';

const token = 'm'.repeat(48);
const productId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const sellerId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const shopId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

function response(status: number, data: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify({ data, meta: { apiVersion: '1', requestId: 'test-marketplace' } }),
  } as Response;
}

const product = {
  id: productId,
  title: 'Linen Jacket',
  description: 'Lightweight everyday jacket',
  category: { id: 'fashion', name: 'Fashion' },
  priceMinor: '1250000',
  currency: 'NGN',
  condition: 'new',
  stockQuantity: 4,
  mediaAssetIds: ['dddddddd-dddd-4ddd-8ddd-dddddddddddd'],
  seller: {
    userId: sellerId,
    shopId,
    shopName: 'Verified Wardrobe',
    slug: 'verified-wardrobe',
    location: 'Port Harcourt',
    verificationState: 'verified',
  },
  createdAt: '2026-12-20T12:00:00.000Z',
};

describe('Marketplace mobile API', () => {
  it('loads the category catalogue with the authenticated session', async () => {
    const fetchImpl = vi.fn(async () => response(200, {
      items: [{ id: 'fashion', name: 'Fashion', productCount: 1 }],
    }));
    const result = await listMarketplaceCategories(token, {
      baseUrl: 'https://api.fynxdi.com/api/v1',
      fetchImpl,
    });
    expect(result.items[0]?.productCount).toBe(1);
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.fynxdi.com/api/v1/marketplace/categories',
      expect.objectContaining({ method: 'GET', headers: expect.objectContaining({ authorization: 'Bearer ' + token }) }),
    );
  });

  it('searches by text and category and rejects incomplete catalogue data', async () => {
    const fetchImpl = vi.fn(async () => response(200, { items: [product], nextCursor: null }));
    const result = await listMarketplaceProducts(token, { q: 'linen jacket', category: 'fashion', limit: 24 }, {
      baseUrl: 'https://api.fynxdi.com/api/v1',
      fetchImpl,
    });
    expect(result.items[0]?.seller.shopName).toBe('Verified Wardrobe');
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.fynxdi.com/api/v1/marketplace/products?limit=24&q=linen+jacket&category=fashion',
      expect.objectContaining({ method: 'GET' }),
    );

    const invalidFetch = vi.fn(async () => response(200, { items: [{ id: 'invalid' }], nextCursor: null }));
    await expect(listMarketplaceProducts(token, {}, { fetchImpl: invalidFetch }))
      .rejects.toBeInstanceOf(MarketplaceApiError);
  });

  it('rejects invalid category and oversized search before a network request', async () => {
    const fetchImpl = vi.fn();
    await expect(listMarketplaceProducts(token, { category: 'cash-market' }, { fetchImpl }))
      .rejects.toBeInstanceOf(MarketplaceApiError);
    await expect(listMarketplaceProducts(token, { q: 'x'.repeat(81) }, { fetchImpl }))
      .rejects.toBeInstanceOf(MarketplaceApiError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

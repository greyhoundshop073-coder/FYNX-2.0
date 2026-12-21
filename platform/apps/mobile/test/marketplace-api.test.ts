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


const sellerShop = {
  id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  ownerUserId: sellerId,
  shopName: 'Verified Wardrobe',
  slug: 'verified-wardrobe',
  category: { id: 'fashion', name: 'Fashion' },
  description: 'Everyday clothing',
  location: 'Port Harcourt',
  verificationState: 'pending',
  createdAt: '2026-12-21T11:00:00.000Z',
};
const sellerProduct = {
  ...product,
  status: 'draft',
  seller: {
    userId: sellerId,
    shopId,
    shopName: 'Verified Wardrobe',
    slug: 'verified-wardrobe',
    location: 'Port Harcourt',
    verificationState: 'pending',
  },
};

describe('Seller Centre mobile API', () => {
  it('loads and creates an authenticated seller shop application', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response(200, { shop: null }))
      .mockResolvedValueOnce(response(201, { shop: sellerShop }));
    const empty = await (await import('../src/api/marketplace')).getSellerShop(token, {
      baseUrl: 'https://api.fynxdi.com/api/v1', fetchImpl,
    });
    expect(empty.shop).toBeNull();

    const created = await (await import('../src/api/marketplace')).createSellerShop(token, {
      shopName: 'Verified Wardrobe', category: 'fashion', description: 'Everyday clothing', location: 'Port Harcourt',
    }, { baseUrl: 'https://api.fynxdi.com/api/v1', fetchImpl });
    expect(created.shop.verificationState).toBe('pending');
    expect(fetchImpl).toHaveBeenLastCalledWith(
      'https://api.fynxdi.com/api/v1/marketplace/seller/shop',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ authorization: 'Bearer ' + token, 'content-type': 'application/json' }),
        body: JSON.stringify({ shopName: 'Verified Wardrobe', category: 'fashion', description: 'Everyday clothing', location: 'Port Harcourt' }),
      }),
    );
  });

  it('saves a product draft and changes publication status through owner routes', async () => {
    const published = { ...sellerProduct, status: 'published', mediaAssetIds: ['dddddddd-dddd-4ddd-8ddd-dddddddddddd'], seller: { ...sellerProduct.seller, verificationState: 'verified' } };
    const unlisted = { ...published, status: 'unlisted' };
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response(200, { items: [sellerProduct] }))
      .mockResolvedValueOnce(response(201, { product: sellerProduct }))
      .mockResolvedValueOnce(response(201, { product: published }))
      .mockResolvedValueOnce(response(201, { product: unlisted }));
    const api = await import('../src/api/marketplace');
    const drafts = await api.listSellerProducts(token, { fetchImpl });
    expect(drafts.items[0]?.status).toBe('draft');

    const created = await api.createSellerProductDraft(token, {
      title: 'Linen Jacket', category: 'fashion', priceMinor: '1250000', stockQuantity: 4, mediaAssetIds: [],
    }, { fetchImpl });
    expect(created.product.title).toBe('Linen Jacket');

    const live = await api.publishSellerProduct(token, productId, { fetchImpl });
    expect(live.product.status).toBe('published');
    const hidden = await api.unlistSellerProduct(token, productId, { fetchImpl });
    expect(hidden.product.status).toBe('unlisted');
  });
});


describe('Marketplace product media API', () => {
  it('fetches a short-lived private photo URL for an authenticated product media reference', async () => {
    const mediaId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    const grant = {
      assetId: mediaId,
      url: 'https://media.example.test/private-image?signature=fixture',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const fetchImpl = vi.fn(async () => response(200, grant));
    const api = await import('../src/api/marketplace');
    const result = await api.getMarketplaceProductMediaDownloadUrl(token, productId, mediaId, {
      baseUrl: 'https://api.fynxdi.com/api/v1',
      fetchImpl,
    });
    expect(result.url).toBe(grant.url);
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.fynxdi.com/api/v1/marketplace/products/' + productId + '/media/' + mediaId,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ authorization: 'Bearer ' + token }),
      }),
    );
  });

  it('rejects invalid product and media references before the network request', async () => {
    const fetchImpl = vi.fn();
    const api = await import('../src/api/marketplace');
    await expect(api.getMarketplaceProductMediaDownloadUrl(token, 'invalid', 'invalid', { fetchImpl }))
      .rejects.toBeInstanceOf(MarketplaceApiError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

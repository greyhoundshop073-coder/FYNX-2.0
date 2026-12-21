import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../../platform/database/database.service';
import { createPageResult, decodePageCursor, parsePaginationQuery } from '../../platform/contracts/pagination';
import { MEDIA_READINESS, type MediaReadiness } from '../../platform/contracts/media-readiness';
import { DomainError } from '../../platform/errors/domain-error';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const CATEGORY_DATA = [
  { id: 'fashion', name: 'Fashion' },
  { id: 'beauty', name: 'Beauty' },
  { id: 'tech', name: 'Tech' },
  { id: 'home-art', name: 'Home & Art' },
  { id: 'food-dining', name: 'Food & Dining' },
] as const;

interface ShopRow {
  id: string;
  owner_user_id: string;
  shop_name: string;
  slug: string;
  category_slug: string;
  description: string;
  location: string;
  verification_state: 'pending' | 'verified' | 'rejected';
  created_at: Date | string;
}
interface ProductRow {
  id: string;
  title: string;
  description: string;
  category_slug: string;
  price_minor: string | number;
  currency: string;
  condition: string;
  stock_quantity: number;
  media_asset_ids: string[];
  status: 'draft' | 'published' | 'unlisted' | 'removed';
  shop_id: string;
  shop_name: string;
  shop_slug: string;
  shop_location: string;
  owner_user_id: string;
  shop_verification_state: 'pending' | 'verified' | 'rejected';
  created_at: Date | string;
  cursor_created_at: string;
}

function categoryName(slug: string): string {
  return CATEGORY_DATA.find((category) => category.id === slug)?.name ?? slug;
}
function normaliseSearch(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', 'Marketplace search must be text.');
  const search = value.trim().replace(/\s+/g, ' ');
  if (search.length > 80) throw new DomainError('VALIDATION_FAILED', 'Marketplace search is limited to 80 characters.');
  return search.length === 0 ? null : search;
}
function normaliseCategory(value: unknown): string | null {
  if (value === undefined || value === null || value === '' || value === 'all') return null;
  if (typeof value !== 'string' || !CATEGORY_DATA.some((category) => category.id === value)) {
    throw new DomainError('VALIDATION_FAILED', 'Choose a valid Marketplace category.');
  }
  return value;
}
function inputRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DomainError('VALIDATION_FAILED', 'The Marketplace request is invalid.');
  }
  return value as Record<string, unknown>;
}
function boundedText(value: unknown, name: string, maximum: number, minimum = 0): string {
  if (typeof value !== 'string') throw new DomainError('VALIDATION_FAILED', name + ' must be text.');
  const text = value.trim();
  if (text.length < minimum || text.length > maximum) {
    throw new DomainError('VALIDATION_FAILED', name + ' must contain ' + minimum + ' to ' + maximum + ' characters.');
  }
  return text;
}

@Injectable()
export class MarketplaceService {
  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(MEDIA_READINESS) private readonly mediaReadiness: MediaReadiness,
  ) {}

  async listCategories() {
    const counts = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<{ category_slug: string; product_count: number }>(
        'SELECT p.category_slug, count(*)::int AS product_count ' +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE p.status = $1 AND s.verification_state = $2 GROUP BY p.category_slug',
        ['published', 'verified'],
      ));
    const countBySlug = new Map(counts.rows.map((row) => [row.category_slug, Number(row.product_count)]));
    return {
      items: CATEGORY_DATA.map((category) => ({
        id: category.id,
        name: category.name,
        productCount: countBySlug.get(category.id) ?? 0,
      })),
    };
  }

  async listProducts(_viewerId: string, query: Record<string, unknown>) {
    const page = parsePaginationQuery(query);
    const category = normaliseCategory(query.category);
    const search = normaliseSearch(query.q);
    let cursorDate: string | null = null;
    let cursorId: string | null = null;
    if (page.cursor !== null) {
      const values = decodePageCursor(page.cursor);
      if (values.length !== 2 || !Number.isFinite(Date.parse(values[0] ?? '')) || !UUID.test(values[1] ?? '')) {
        throw new DomainError('VALIDATION_FAILED', 'The Marketplace page cursor is invalid.');
      }
      cursorDate = values[0]!;
      cursorId = values[1]!;
    }
    const pattern = search === null ? null : '%' + search.replace(/[\\%_]/g, '\\$&') + '%';
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ProductRow>(
        'SELECT p.id, p.title, p.description, p.category_slug, p.price_minor::text AS price_minor, ' +
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.status, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, ' +
        's.verification_state AS shop_verification_state, p.created_at, ' +
        'to_char(p.created_at AT TIME ZONE $7, $8) AS cursor_created_at ' +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE p.status = $1 AND s.verification_state = $2 ' +
        'AND ($3::text IS NULL OR p.category_slug = $3) ' +
        "AND ($4::text IS NULL OR p.title ILIKE $4 ESCAPE E'\\\\' OR p.description ILIKE $4 ESCAPE E'\\\\' OR s.shop_name ILIKE $4 ESCAPE E'\\\\') " +
        'AND ($5::timestamptz IS NULL OR (p.created_at, p.id) < ($5::timestamptz, $6::uuid)) ' +
        'ORDER BY p.created_at DESC, p.id DESC LIMIT $9',
        ['published', 'verified', category, pattern, cursorDate, cursorId, 'UTC',
          'YYYY-MM-DD"T"HH24:MI:SS.US"Z"', page.limit + 1],
      ));
    const pageResult = createPageResult(result.rows, page.limit, (row) => [row.cursor_created_at, row.id]);
    const items: ReturnType<MarketplaceService['productView']>[] = [];
    for (const row of pageResult.items) {
      try {
        await this.mediaReadiness.assertReadyOwned(row.owner_user_id, row.media_asset_ids ?? [], 'marketplace_listing');
        items.push(this.productView(row));
      } catch (error) {
        if (error instanceof DomainError && error.code === 'VALIDATION_FAILED') continue;
        throw error;
      }
    }
    return { items, nextCursor: pageResult.nextCursor };
  }

  async getProduct(_viewerId: string, id: string) {
    if (!UUID.test(id)) throw new DomainError('VALIDATION_FAILED', 'The product reference is invalid.');
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ProductRow>(
        'SELECT p.id, p.title, p.description, p.category_slug, p.price_minor::text AS price_minor, ' +
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.status, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, ' +
        's.verification_state AS shop_verification_state, p.created_at, ' +
        "to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') AS cursor_created_at " +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE p.id = $1 AND p.status = $2 AND s.verification_state = $3',
        [id, 'published', 'verified'],
      ));
    const row = result.rows[0];
    if (!row) throw new DomainError('NOT_FOUND', 'This Marketplace listing is unavailable.');
    try {
      await this.mediaReadiness.assertReadyOwned(row.owner_user_id, row.media_asset_ids ?? [], 'marketplace_listing');
    } catch {
      throw new DomainError('NOT_FOUND', 'This Marketplace listing is unavailable.');
    }
    return this.productView(row);
  }

  async getProductMediaGrant(viewerId: string, productId: string, mediaId: string) {
    if (!UUID.test(mediaId)) throw new DomainError('NOT_FOUND', 'Media item was not found.');
    const product = await this.getProduct(viewerId, productId);
    if (!product.mediaAssetIds.includes(mediaId)) {
      throw new DomainError('NOT_FOUND', 'Media item was not found.');
    }
    const grant = await this.mediaReadiness.createMarketplaceDownloadGrant(mediaId);
    return { assetId: mediaId, url: grant.url, expiresAt: grant.expiresAt };
  }

  async getSellerShop(ownerId: string) {
    const shop = await this.findOwnShop(ownerId);
    return { shop: shop ? this.shopView(shop) : null };
  }

  async createSellerShop(ownerId: string, rawInput: unknown) {
    const input = inputRecord(rawInput);
    const shopName = boundedText(input.shopName, 'Shop name', 80, 2);
    const category = normaliseCategory(input.category);
    if (category === null) throw new DomainError('VALIDATION_FAILED', 'Choose a shop category.');
    const description = input.description === undefined ? '' : boundedText(input.description, 'Shop description', 800);
    const location = input.location === undefined ? '' : boundedText(input.location, 'Shop location', 80);
    const slugBase = shopName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72) || 'shop';
    const slug = slugBase + '-' + randomUUID().slice(0, 8);
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ShopRow>(
        'INSERT INTO marketplace_shops (id, owner_user_id, shop_name, slug, category_slug, description, location, verification_state) ' +
        'VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (owner_user_id) DO NOTHING ' +
        'RETURNING id, owner_user_id, shop_name, slug, category_slug, description, location, verification_state, created_at',
        [randomUUID(), ownerId, shopName, slug, category, description, location, 'pending'],
      ));
    const row = result.rows[0];
    if (!row) throw new DomainError('CONFLICT', 'A seller shop or application already exists for this account.');
    return { shop: this.shopView(row) };
  }

  async listSellerProducts(ownerId: string) {
    const shop = await this.findOwnShop(ownerId);
    if (!shop) return { items: [] };
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ProductRow>(
        'SELECT p.id, p.title, p.description, p.category_slug, p.price_minor::text AS price_minor, ' +
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.status, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, ' +
        's.verification_state AS shop_verification_state, p.created_at, ' +
        "to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') AS cursor_created_at " +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE s.owner_user_id = $1 ORDER BY p.updated_at DESC, p.id DESC LIMIT 100',
        [ownerId],
      ));
    return { items: result.rows.map((row) => this.sellerProductView(row)) };
  }

  async createSellerProductDraft(ownerId: string, rawInput: unknown) {
    const input = inputRecord(rawInput);
    const shop = await this.findOwnShop(ownerId);
    if (!shop) throw new DomainError('CONFLICT', 'Create your seller shop before adding a product.');
    const title = boundedText(input.title, 'Product title', 120, 2);
    const description = input.description === undefined ? '' : boundedText(input.description, 'Product description', 3000);
    const category = normaliseCategory(input.category);
    if (category === null) throw new DomainError('VALIDATION_FAILED', 'Choose a product category.');
    const priceMinor = typeof input.priceMinor === 'string' ? input.priceMinor : '';
    if (!/^[1-9][0-9]{0,14}$/.test(priceMinor)) {
      throw new DomainError('VALIDATION_FAILED', 'Enter a valid product price in kobo.');
    }
    const stockQuantity = input.stockQuantity;
    if (typeof stockQuantity !== 'number' || !Number.isSafeInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 1_000_000) {
      throw new DomainError('VALIDATION_FAILED', 'Enter a valid whole-number stock quantity.');
    }
    const condition = input.condition === undefined ? 'new' : input.condition;
    if (condition !== 'new' && condition !== 'used' && condition !== 'refurbished') {
      throw new DomainError('VALIDATION_FAILED', 'Choose a valid product condition.');
    }
    const mediaAssetIds = input.mediaAssetIds === undefined ? [] : input.mediaAssetIds;
    if (!Array.isArray(mediaAssetIds) || mediaAssetIds.length > 8 ||
      !mediaAssetIds.every((id) => typeof id === 'string' && UUID.test(id)) ||
      new Set(mediaAssetIds).size !== mediaAssetIds.length) {
      throw new DomainError('VALIDATION_FAILED', 'Add up to eight unique valid product media references.');
    }
    if (mediaAssetIds.length > 0) {
      await this.mediaReadiness.assertReadyOwned(ownerId, mediaAssetIds, 'marketplace_listing');
    }
    const inserted = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<{ id: string }>(
        'INSERT INTO marketplace_products (id, shop_id, title, description, category_slug, price_minor, currency, condition, stock_quantity, media_asset_ids, status) ' +
        "VALUES ($1,$2,$3,$4,$5,$6,'NGN',$7,$8,$9::uuid[],'draft') RETURNING id",
        [randomUUID(), shop.id, title, description, category, priceMinor, condition, stockQuantity, mediaAssetIds],
      ));
    const id = inserted.rows[0]?.id;
    if (!id) throw new DomainError('INTERNAL', 'The product draft could not be saved.');
    const row = await this.findSellerProductRow(ownerId, id);
    if (!row) throw new DomainError('INTERNAL', 'The saved product draft could not be loaded.');
    return { product: this.sellerProductView(row) };
  }

  async publishSellerProduct(ownerId: string, id: string) {
    const row = await this.findSellerProductRow(ownerId, id);
    if (!row) throw new DomainError('NOT_FOUND', 'This seller product was not found.');
    if (row.status === 'published') return { product: this.sellerProductView(row) };
    if (row.shop_verification_state !== 'verified') {
      throw new DomainError('FORBIDDEN', 'Your shop must be verified before a product can be published.');
    }
    if (!row.media_asset_ids || row.media_asset_ids.length === 0) {
      throw new DomainError('VALIDATION_FAILED', 'Add at least one approved product photo or video before publishing.');
    }
    await this.mediaReadiness.assertReadyOwned(ownerId, row.media_asset_ids, 'marketplace_listing');
    const changed = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<{ id: string }>(
        "UPDATE marketplace_products SET status='published', updated_at=now() WHERE id=$1 AND shop_id=$2 AND status IN ('draft','unlisted') RETURNING id",
        [id, row.shop_id],
      ));
    if (changed.rowCount !== 1) throw new DomainError('CONFLICT', 'The product changed before it could be published. Refresh and retry.');
    const updated = await this.findSellerProductRow(ownerId, id);
    if (!updated) throw new DomainError('NOT_FOUND', 'This seller product was not found.');
    return { product: this.sellerProductView(updated) };
  }

  async unlistSellerProduct(ownerId: string, id: string) {
    const row = await this.findSellerProductRow(ownerId, id);
    if (!row) throw new DomainError('NOT_FOUND', 'This seller product was not found.');
    if (row.status === 'unlisted') return { product: this.sellerProductView(row) };
    if (row.status !== 'published') throw new DomainError('CONFLICT', 'Only a published listing can be unlisted.');
    await this.database.withTransaction('marketplace', async (tx) =>
      tx.query("UPDATE marketplace_products SET status='unlisted', updated_at=now() WHERE id=$1 AND shop_id=$2 AND status='published'", [id, row.shop_id]));
    const updated = await this.findSellerProductRow(ownerId, id);
    if (!updated) throw new DomainError('NOT_FOUND', 'This seller product was not found.');
    return { product: this.sellerProductView(updated) };
  }

  private async findOwnShop(ownerId: string): Promise<ShopRow | null> {
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ShopRow>(
        'SELECT id, owner_user_id, shop_name, slug, category_slug, description, location, verification_state, created_at ' +
        'FROM marketplace_shops WHERE owner_user_id = $1 LIMIT 1',
        [ownerId],
      ));
    return result.rows[0] ?? null;
  }

  private async findSellerProductRow(ownerId: string, id: string): Promise<ProductRow | null> {
    if (!UUID.test(id)) throw new DomainError('VALIDATION_FAILED', 'The product reference is invalid.');
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ProductRow>(
        'SELECT p.id, p.title, p.description, p.category_slug, p.price_minor::text AS price_minor, ' +
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.status, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, ' +
        's.verification_state AS shop_verification_state, p.created_at, ' +
        "to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') AS cursor_created_at " +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE p.id = $1 AND s.owner_user_id = $2 LIMIT 1',
        [id, ownerId],
      ));
    return result.rows[0] ?? null;
  }

  private shopView(row: ShopRow) {
    return {
      id: row.id,
      ownerUserId: row.owner_user_id,
      shopName: row.shop_name,
      slug: row.slug,
      category: { id: row.category_slug, name: categoryName(row.category_slug) },
      description: row.description,
      location: row.location,
      verificationState: row.verification_state,
      createdAt: new Date(row.created_at).toISOString(),
    };
  }

  private sellerProductView(row: ProductRow) {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: { id: row.category_slug, name: categoryName(row.category_slug) },
      priceMinor: String(row.price_minor),
      currency: row.currency,
      condition: row.condition,
      stockQuantity: Number(row.stock_quantity),
      mediaAssetIds: row.media_asset_ids ?? [],
      status: row.status,
      seller: {
        userId: row.owner_user_id,
        shopId: row.shop_id,
        shopName: row.shop_name,
        slug: row.shop_slug,
        location: row.shop_location,
        verificationState: row.shop_verification_state,
      },
      createdAt: new Date(row.created_at).toISOString(),
    };
  }

  private productView(row: ProductRow) {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: { id: row.category_slug, name: categoryName(row.category_slug) },
      priceMinor: String(row.price_minor),
      currency: row.currency,
      condition: row.condition,
      stockQuantity: Number(row.stock_quantity),
      mediaAssetIds: row.media_asset_ids ?? [],
      seller: {
        userId: row.owner_user_id,
        shopId: row.shop_id,
        shopName: row.shop_name,
        slug: row.shop_slug,
        location: row.shop_location,
        verificationState: 'verified' as const,
      },
      createdAt: new Date(row.created_at).toISOString(),
    };
  }
}

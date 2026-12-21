import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../platform/database/database.service';
import { createPageResult, decodePageCursor, parsePaginationQuery } from '../../platform/contracts/pagination';
import { DomainError } from '../../platform/errors/domain-error';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const CATEGORY_DATA = [
  { id: 'fashion', name: 'Fashion' },
  { id: 'beauty', name: 'Beauty' },
  { id: 'tech', name: 'Tech' },
  { id: 'home-art', name: 'Home & Art' },
  { id: 'food-dining', name: 'Food & Dining' },
] as const;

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
  shop_id: string;
  shop_name: string;
  shop_slug: string;
  shop_location: string;
  owner_user_id: string;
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

@Injectable()
export class MarketplaceService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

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
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, p.created_at, ' +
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
    return {
      items: pageResult.items.map((row) => this.productView(row)),
      nextCursor: pageResult.nextCursor,
    };
  }

  async getProduct(_viewerId: string, id: string) {
    if (!UUID.test(id)) throw new DomainError('VALIDATION_FAILED', 'The product reference is invalid.');
    const result = await this.database.withTransaction('marketplace', async (tx) =>
      tx.query<ProductRow>(
        'SELECT p.id, p.title, p.description, p.category_slug, p.price_minor::text AS price_minor, ' +
        'p.currency, p.condition, p.stock_quantity, p.media_asset_ids, p.shop_id, ' +
        's.shop_name, s.slug AS shop_slug, s.location AS shop_location, s.owner_user_id, p.created_at, ' +
        "to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"') AS cursor_created_at " +
        'FROM marketplace_products p JOIN marketplace_shops s ON s.id = p.shop_id ' +
        'WHERE p.id = $1 AND p.status = $2 AND s.verification_state = $3',
        [id, 'published', 'verified'],
      ));
    const row = result.rows[0];
    if (!row) throw new DomainError('NOT_FOUND', 'This Marketplace listing is unavailable.');
    return this.productView(row);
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

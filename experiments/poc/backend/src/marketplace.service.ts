import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

type VariantRecord = {
  variantId: string;
  label: string;
  sku: string;
  priceMinor: number | string;
  currency: string;
  availableStock: number | string;
};

type ListingRow = {
  product_id: string;
  seller_shop_id: string;
  title: string;
  description: string;
  category: string;
  created_at: Date | string;
  variants: VariantRecord[] | string;
};

type SearchInput = {
  query?: string;
  category?: string;
  sort: 'newest' | 'price_asc' | 'price_desc';
  limit: number;
  offset: number;
  sessionToken: string | undefined;
};

function safeSchemaName(): string {
  const value = process.env.POC_MARKETPLACE_SCHEMA ?? 'fynx_poc_marketplace';
  if (!/^[a-z0-9_]{1,48}$/.test(value)) {
    throw new InternalServerErrorException('Invalid isolated POC marketplace schema name');
  }
  return value;
}

@Injectable()
export class MarketplaceService {
  private readonly listingsTable: string;
  private readonly variantsTable: string;

  constructor(
    private readonly database: PostgresPoolService,
    private readonly sessions: SessionService,
  ) {
    const schema = safeSchemaName();
    this.listingsTable = `"${schema}"."listings"`;
    this.variantsTable = `"${schema}"."listing_variants"`;
  }

  private assertPocMode(): void {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new InternalServerErrorException('Marketplace API requires the isolated POC database configuration');
    }
  }

  private shape(row: ListingRow) {
    const variants = typeof row.variants === 'string'
      ? JSON.parse(row.variants) as VariantRecord[]
      : row.variants;
    return {
      productId: row.product_id,
      sellerShopId: row.seller_shop_id,
      title: row.title,
      description: row.description,
      category: row.category,
      createdAt: row.created_at,
      variants: variants.map((variant) => ({
        variantId: variant.variantId,
        label: variant.label,
        sku: variant.sku,
        priceMinor: String(variant.priceMinor),
        currency: variant.currency,
        availableStock: Number(variant.availableStock),
      })),
      synthetic: true,
    };
  }

  async searchListings(input: SearchInput) {
    this.assertPocMode();
    const query = input.query?.trim() || null;
    const category = input.category?.trim() || null;
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      await this.sessions.authenticateInTransaction(client, input.sessionToken);

      // Predicates are assembled conditionally instead of being written as
      // `$1 IS NULL OR ... ILIKE ...`. PostgreSQL cannot use the pg_trgm
      // indexes through that null-guarded form, so every search fell back to a
      // sequential scan of the whole catalogue. Concrete predicates keep the
      // trigram plan available while the filters stay optional.
      const filters: string[] = [`listing.status = 'ACTIVE'`];
      const values: unknown[] = [];
      if (query !== null) {
        values.push(`%${query}%`);
        const placeholder = `$${values.length}`;
        filters.push(
          `(listing.title ILIKE ${placeholder} OR listing.description ILIKE ${placeholder})`,
        );
      }
      if (category !== null) {
        values.push(category);
        filters.push(`listing.category = $${values.length}`);
      }
      const whereClause = filters.join('\n             AND ');

      // Minor-unit values from different currencies are not comparable. Do
      // not return a numerically sorted cross-currency catalogue as if they were.
      if (input.sort !== 'newest') {
        const currencies = await client.query<{ currency_count: number }>(
          `SELECT count(DISTINCT variant.currency)::int AS currency_count
           FROM ${this.listingsTable} AS listing
           INNER JOIN ${this.variantsTable} AS variant ON variant.product_id = listing.product_id
           WHERE ${whereClause}`,
          values,
        );
        if ((currencies.rows[0]?.currency_count ?? 0) > 1) {
          throw new BadRequestException(
            'Price sorting requires a single currency in the filtered results; narrow the search or sort by newest',
          );
        }
      }

      const count = await client.query<{ total: number }>(
        `SELECT count(*)::int AS total FROM ${this.listingsTable} AS listing
         WHERE ${whereClause}`,
        values,
      );
      const sortPlaceholder = `$${values.length + 1}`;
      const limitPlaceholder = `$${values.length + 2}`;
      const offsetPlaceholder = `$${values.length + 3}`;
      const rows = await client.query<ListingRow>(
        `SELECT listing.product_id, listing.seller_shop_id, listing.title,
                listing.description, listing.category, listing.created_at,
                COALESCE(
                  jsonb_agg(jsonb_build_object(
                    'variantId', variant.variant_id, 'label', variant.label,
                    'sku', variant.sku, 'priceMinor', variant.price_minor::text,
                    'currency', variant.currency, 'availableStock', variant.available_stock
                  ) ORDER BY variant.variant_id) FILTER (WHERE variant.variant_id IS NOT NULL),
                  '[]'::jsonb
                ) AS variants
         FROM ${this.listingsTable} AS listing
         LEFT JOIN ${this.variantsTable} AS variant ON variant.product_id = listing.product_id
         WHERE ${whereClause}
         GROUP BY listing.product_id, listing.seller_shop_id, listing.title,
                  listing.description, listing.category, listing.created_at
         ORDER BY
           CASE WHEN ${sortPlaceholder} = 'price_asc' THEN min(variant.price_minor) END ASC NULLS LAST,
           CASE WHEN ${sortPlaceholder} = 'price_desc' THEN min(variant.price_minor) END DESC NULLS LAST,
           CASE WHEN ${sortPlaceholder} = 'newest' THEN listing.created_at END DESC NULLS LAST,
           listing.product_id ASC
         LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}`,
        [...values, input.sort, input.limit, input.offset],
      );
      const response = {
        items: rows.rows.map((row) => this.shape(row)),
        total: count.rows[0].total,
        limit: input.limit,
        offset: input.offset,
        sort: input.sort,
        filters: { query, category },
        synthetic: true,
      };
      await client.query('COMMIT');
      return response;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async getListing(productId: string, sessionToken: string | undefined) {
    this.assertPocMode();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      await this.sessions.authenticateInTransaction(client, sessionToken);
      const result = await client.query<ListingRow>(
        `SELECT listing.product_id, listing.seller_shop_id, listing.title,
                listing.description, listing.category, listing.created_at,
                COALESCE(
                  jsonb_agg(jsonb_build_object(
                    'variantId', variant.variant_id, 'label', variant.label,
                    'sku', variant.sku, 'priceMinor', variant.price_minor::text,
                    'currency', variant.currency, 'availableStock', variant.available_stock
                  ) ORDER BY variant.variant_id) FILTER (WHERE variant.variant_id IS NOT NULL),
                  '[]'::jsonb
                ) AS variants
         FROM ${this.listingsTable} AS listing
         LEFT JOIN ${this.variantsTable} AS variant ON variant.product_id = listing.product_id
         WHERE listing.product_id = $1 AND listing.status = 'ACTIVE'
         GROUP BY listing.product_id, listing.seller_shop_id, listing.title,
                  listing.description, listing.category, listing.created_at`,
        [productId],
      );
      if (result.rowCount !== 1) throw new NotFoundException('Active canonical product listing not found');
      const listing = this.shape(result.rows[0]);
      await client.query('COMMIT');
      return listing;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async assertProductConversationContext(
    client: PoolClient,
    productId: string,
    conversationId: string,
    conversationMembersTable: string,
  ): Promise<void> {
    const listing = await client.query<{ seller_shop_id: string }>(
      `SELECT seller_shop_id
       FROM ${this.listingsTable}
       WHERE product_id = $1 AND status = 'ACTIVE'
       FOR SHARE`,
      [productId],
    );
    if (listing.rowCount !== 1) {
      throw new NotFoundException('Active canonical product listing not found');
    }

    const sellerMembers = await client.query(
      `SELECT shop_membership.user_id
       FROM ${conversationMembersTable} AS conversation_member
       INNER JOIN public.fynx_poc_shop_memberships AS shop_membership
         ON shop_membership.user_id = conversation_member.user_id
       WHERE conversation_member.conversation_id = $1
         AND shop_membership.shop_id = $2
         AND shop_membership.active = true
       FOR SHARE OF conversation_member, shop_membership`,
      [conversationId, listing.rows[0].seller_shop_id],
    );
    if (sellerMembers.rowCount === 0) {
      throw new ForbiddenException('Product-linked chat must include an active member of the seller shop');
    }

    const buyers = await client.query(
      `SELECT 1
       FROM ${conversationMembersTable} AS conversation_member
       WHERE conversation_member.conversation_id = $1
         AND NOT EXISTS (
           SELECT 1
           FROM public.fynx_poc_shop_memberships AS shop_membership
           WHERE shop_membership.shop_id = $2
             AND shop_membership.user_id = conversation_member.user_id
         )
       ORDER BY conversation_member.user_id
       LIMIT 1
       FOR SHARE OF conversation_member`,
      [conversationId, listing.rows[0].seller_shop_id],
    );
    if (buyers.rowCount === 0) {
      throw new ForbiddenException('Product-linked chat must include a buyer outside the seller shop');
    }
  }
}

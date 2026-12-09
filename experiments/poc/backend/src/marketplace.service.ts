import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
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
  private readonly reservationsTable: string;

  constructor(
    private readonly database: PostgresPoolService,
    private readonly sessions: SessionService,
  ) {
    const schema = safeSchemaName();
    this.listingsTable = `"${schema}"."listings"`;
    this.variantsTable = `"${schema}"."listing_variants"`;
    this.reservationsTable = `"${schema}"."inventory_reservations"`;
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

  async reserveInventory(input: {
    sessionToken: string | undefined;
    productId: string;
    variantId: string;
    quantity: number;
    idempotencyKey: string | undefined;
  }) {
    this.assertPocMode();
    const key = input.idempotencyKey?.trim() ?? '';
    if (key.length < 8 || key.length > 128) {
      throw new BadRequestException('Idempotency-Key must contain 8 to 128 characters');
    }
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(input.productId) ||
        !/^[A-Za-z0-9_-]{1,128}$/.test(input.variantId)) {
      throw new BadRequestException('Invalid product or variant reference');
    }
    if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 10) {
      throw new BadRequestException('Reservation quantity must be an integer from 1 to 10');
    }

    const fingerprint = createHash('sha256')
      .update(JSON.stringify({
        productId: input.productId,
        variantId: input.variantId,
        quantity: input.quantity,
      }))
      .digest('hex');
    const configuredTtl = Number(process.env.POC_INVENTORY_RESERVATION_TTL_SECONDS ?? 900);
    const ttlSeconds = Number.isInteger(configuredTtl) && configuredTtl >= 60 && configuredTtl <= 3600
      ? configuredTtl
      : 900;

    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, input.sessionToken);

      // Serialize same-buyer retries even if a caller accidentally reuses one
      // key across different variants; the unique index remains the final guard.
      await client.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [`${session.subjectId}:${key}`],
      );

      // Lock the variant before reservation rows. Reserve, release and expiry
      // use the same order, so stock cannot be restored twice under contention.
      const variant = await client.query<{ seller_shop_id: string; available_stock: number }>(
        `SELECT listing.seller_shop_id, variant.available_stock
         FROM ${this.listingsTable} AS listing
         INNER JOIN ${this.variantsTable} AS variant
           ON variant.product_id = listing.product_id
         WHERE listing.product_id = $1
           AND variant.variant_id = $2
           AND listing.status = 'ACTIVE'
         FOR UPDATE OF variant`,
        [input.productId, input.variantId],
      );
      if (variant.rowCount !== 1) {
        throw new NotFoundException('Active product variant not found');
      }

      const sellerMembership = await client.query(
        `SELECT 1
         FROM public.fynx_poc_shop_memberships
         WHERE shop_id = $1 AND user_id = $2 AND active = true
         FOR SHARE`,
        [variant.rows[0].seller_shop_id, session.subjectId],
      );
      if (sellerMembership.rows.length > 0) {
        throw new ForbiddenException('Seller shop members cannot reserve their own listing');
      }

      // Expired holds are restored while the variant row remains locked.
      const expired = await client.query<{ quantity: number }>(
        `UPDATE ${this.reservationsTable}
         SET status = 'EXPIRED', released_at = now()
         WHERE variant_id = $1 AND status = 'RESERVED' AND expires_at <= now()
         RETURNING quantity`,
        [input.variantId],
      );
      const expiredQuantity = expired.rows.reduce((total, row) => total + Number(row.quantity), 0);
      let availableStock = Number(variant.rows[0].available_stock);
      if (expiredQuantity > 0) {
        const restored = await client.query<{ available_stock: number }>(
          `UPDATE ${this.variantsTable}
           SET available_stock = available_stock + $1
           WHERE variant_id = $2
           RETURNING available_stock`,
          [expiredQuantity, input.variantId],
        );
        availableStock = Number(restored.rows[0].available_stock);
      }

      const existing = await client.query<{
        reservation_id: string;
        request_fingerprint: string;
        product_id: string;
        variant_id: string;
        quantity: number;
        status: string;
        expires_at: Date | string;
      }>(
        `SELECT reservation_id, request_fingerprint, product_id, variant_id, quantity, status, expires_at
         FROM ${this.reservationsTable}
         WHERE buyer_id = $1 AND idempotency_key = $2
         FOR UPDATE`,
        [session.subjectId, key],
      );
      if (existing.rowCount === 1) {
        if (existing.rows[0].request_fingerprint !== fingerprint) {
          throw new ConflictException('Idempotency key was already used for a different reservation request');
        }
        await client.query('COMMIT');
        return {
          reservationId: existing.rows[0].reservation_id,
          productId: existing.rows[0].product_id,
          variantId: existing.rows[0].variant_id,
          quantity: Number(existing.rows[0].quantity),
          status: existing.rows[0].status,
          expiresAt: existing.rows[0].expires_at,
          availableStock,
          duplicate: true,
          synthetic: true,
        };
      }

      if (availableStock < input.quantity) {
        throw new ConflictException('Insufficient available stock for this reservation');
      }

      const updated = await client.query<{ available_stock: number }>(
        `UPDATE ${this.variantsTable}
         SET available_stock = available_stock - $1
         WHERE variant_id = $2 AND available_stock >= $1
         RETURNING available_stock`,
        [input.quantity, input.variantId],
      );
      if (updated.rowCount !== 1) {
        throw new ConflictException('Stock changed before reservation could be committed');
      }

      const inserted = await client.query<{
        reservation_id: string;
        expires_at: Date | string;
      }>(
        `INSERT INTO ${this.reservationsTable}
           (buyer_id, idempotency_key, request_fingerprint, product_id, variant_id,
            quantity, status, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'RESERVED', now() + ($7::int * interval '1 second'))
         RETURNING reservation_id, expires_at`,
        [session.subjectId, key, fingerprint, input.productId, input.variantId, input.quantity, ttlSeconds],
      );

      await client.query('COMMIT');
      return {
        reservationId: inserted.rows[0].reservation_id,
        productId: input.productId,
        variantId: input.variantId,
        quantity: input.quantity,
        status: 'RESERVED',
        expiresAt: inserted.rows[0].expires_at,
        availableStock: Number(updated.rows[0].available_stock),
        duplicate: false,
        synthetic: true,
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async releaseInventory(reservationId: string, sessionToken: string | undefined) {
    this.assertPocMode();
    if (!/^[0-9a-f-]{36}$/i.test(reservationId)) {
      throw new BadRequestException('Invalid reservation reference');
    }

    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const reference = await client.query<{ variant_id: string }>(
        `SELECT variant_id FROM ${this.reservationsTable} WHERE reservation_id = $1`,
        [reservationId],
      );
      if (reference.rowCount !== 1) throw new NotFoundException('Inventory reservation not found');

      await client.query(
        `SELECT variant_id FROM ${this.variantsTable} WHERE variant_id = $1 FOR UPDATE`,
        [reference.rows[0].variant_id],
      );
      const reservation = await client.query<{
        buyer_id: string;
        product_id: string;
        variant_id: string;
        quantity: number;
        status: string;
        expires_at: Date | string;
      }>(
        `SELECT buyer_id, product_id, variant_id, quantity, status, expires_at
         FROM ${this.reservationsTable}
         WHERE reservation_id = $1
         FOR UPDATE`,
        [reservationId],
      );
      if (reservation.rowCount !== 1) throw new NotFoundException('Inventory reservation not found');
      const row = reservation.rows[0];
      if (row.buyer_id !== session.subjectId) {
        throw new ForbiddenException('Only the reserving buyer can release this inventory hold');
      }

      let status = row.status;
      let availableStock = 0;
      let duplicate = true;
      if (row.status === 'RESERVED') {
        status = new Date(row.expires_at).getTime() <= Date.now() ? 'EXPIRED' : 'RELEASED';
        const restored = await client.query<{ available_stock: number }>(
          `UPDATE ${this.variantsTable}
           SET available_stock = available_stock + $1
           WHERE variant_id = $2
           RETURNING available_stock`,
          [Number(row.quantity), row.variant_id],
        );
        availableStock = Number(restored.rows[0].available_stock);
        await client.query(
          `UPDATE ${this.reservationsTable}
           SET status = $1, released_at = now()
           WHERE reservation_id = $2`,
          [status, reservationId],
        );
        duplicate = false;
      } else {
        const stock = await client.query<{ available_stock: number }>(
          `SELECT available_stock FROM ${this.variantsTable} WHERE variant_id = $1`,
          [row.variant_id],
        );
        availableStock = Number(stock.rows[0].available_stock);
      }

      await client.query('COMMIT');
      return {
        reservationId,
        productId: row.product_id,
        variantId: row.variant_id,
        quantity: Number(row.quantity),
        status,
        availableStock,
        duplicate,
        synthetic: true,
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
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

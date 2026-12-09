import { BadRequestException, Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { RateLimit } from './rate-limit';
import { bearerToken, boundedInteger, rejectUnsupportedFields, requireIdentifier, requireIdempotencyKey, requireObject, requirePositiveSafeInteger } from './validation';

@Controller('poc/marketplace')
export class MarketplaceController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get('listings')
  @RateLimit('marketplace-read')
  async search(
    @Headers('authorization') authorization: string | undefined,
    @Query('q') query?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    if (query !== undefined && query.length > 120) {
      throw new BadRequestException('Search query must be 120 characters or fewer');
    }
    if (category !== undefined && category.length > 64) {
      throw new BadRequestException('Category must be 64 characters or fewer');
    }
    const selectedSort = sort ?? 'newest';
    if (!['newest', 'price_asc', 'price_desc'].includes(selectedSort)) {
      throw new BadRequestException('sort must be newest, price_asc or price_desc');
    }
    return this.marketplace.searchListings({
      sessionToken: bearerToken(authorization),
      query,
      category,
      sort: selectedSort as 'newest' | 'price_asc' | 'price_desc',
      limit: boundedInteger(limit, 'limit', { min: 1, max: 50, fallback: 20 }),
      offset: boundedInteger(offset, 'offset', { min: 0, max: 1000, fallback: 0 }),
    });
  }

  @Post('reservations')
  @RateLimit('marketplace-write')
  async reserve(
    @Headers('authorization') authorization: string | undefined,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body() rawBody: unknown,
  ) {
    const body = requireObject(rawBody);
    rejectUnsupportedFields(body, ['productId', 'variantId', 'quantity'], 'Reservation contains unsupported fields');
    const quantity = requirePositiveSafeInteger(body.quantity, 'quantity');
    if (quantity > 10) {
      throw new BadRequestException('Reservation quantity must be 10 or fewer for this POC');
    }
    return this.marketplace.reserveInventory({
      sessionToken: bearerToken(authorization),
      idempotencyKey: requireIdempotencyKey(idempotencyKey),
      productId: requireIdentifier(body.productId, 'productId'),
      variantId: requireIdentifier(body.variantId, 'variantId'),
      quantity,
    });
  }

  @Post('reservations/:reservationId/release')
  @RateLimit('marketplace-write')
  async release(
    @Param('reservationId') reservationId: string,
    @Headers('authorization') authorization?: string,
  ) {
    if (!/^[0-9a-f-]{36}$/i.test(reservationId)) {
      throw new BadRequestException('Invalid reservation reference');
    }
    return this.marketplace.releaseInventory(
      reservationId,
      bearerToken(authorization),
    );
  }

  @Get('listings/:productId')
  @RateLimit('marketplace-read')
  async detail(
    @Param('productId') productId: string,
    @Headers('authorization') authorization?: string,
  ) {
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(productId)) {
      throw new BadRequestException('Invalid product reference');
    }
    return this.marketplace.getListing(productId, bearerToken(authorization));
  }
}

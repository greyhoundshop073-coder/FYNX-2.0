import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  Param,
  Query,
} from '@nestjs/common';
import { SessionService } from './session.service';
import { MarketplaceService } from './marketplace.service';

function bearerToken(authorization?: string): string | undefined {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined;
}

function boundedInteger(value: string | undefined, fallback: number, min: number, max: number, name: string): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new BadRequestException(`${name} must be an integer between ${min} and ${max}`);
  }
  return parsed;
}

@Controller('poc/marketplace')
export class MarketplaceController {
  constructor(
    private readonly marketplace: MarketplaceService,
    private readonly sessions: SessionService,
  ) {}

  @Get('listings')
  async search(
    @Headers('authorization') authorization: string | undefined,
    @Query('q') query?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    await this.sessions.authenticate(bearerToken(authorization));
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
      query,
      category,
      sort: selectedSort as 'newest' | 'price_asc' | 'price_desc',
      limit: boundedInteger(limit, 20, 1, 50, 'limit'),
      offset: boundedInteger(offset, 0, 0, 1000, 'offset'),
    });
  }

  @Get('listings/:productId')
  async detail(
    @Param('productId') productId: string,
    @Headers('authorization') authorization?: string,
  ) {
    await this.sessions.authenticate(bearerToken(authorization));
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(productId)) {
      throw new BadRequestException('Invalid product reference');
    }
    return this.marketplace.getListing(productId);
  }
}

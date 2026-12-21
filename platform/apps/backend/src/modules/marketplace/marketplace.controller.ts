import { Controller, Get, Header, Param, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { DomainError } from '../../platform/errors/domain-error';
import { MarketplaceService } from './marketplace.service';

function userIdOf(request: AuthenticatedRequest): string {
  if (!request.identity) throw new DomainError('UNAUTHENTICATED', 'Authentication is required.');
  return request.identity.id;
}

@Controller({ path: 'marketplace', version: '1' })
@Header('Cache-Control', 'no-store')
export class MarketplaceController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get('categories')
  listCategories(@Req() request: AuthenticatedRequest) {
    userIdOf(request);
    return this.marketplace.listCategories();
  }

  @Get('products')
  listProducts(@Req() request: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    return this.marketplace.listProducts(userIdOf(request), query);
  }

  @Get('products/:id')
  getProduct(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.marketplace.getProduct(userIdOf(request), id);
  }
}

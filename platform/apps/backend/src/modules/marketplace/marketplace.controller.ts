import { Body, Controller, Get, Header, Param, Post, Query, Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../platform/auth/authenticated-request';
import { DomainError } from '../../platform/errors/domain-error';
import { MarketplaceService } from './marketplace.service';

function userIdOf(request: AuthenticatedRequest): string {
  if (!request.identity) throw new DomainError('UNAUTHENTICATED', 'Authentication is required.');
  return request.identity.id;
}

@Controller({ path: 'marketplace', version: '1' })
export class MarketplaceController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Header('Cache-Control', 'no-store')
  @Get('categories')
  listCategories(@Req() request: AuthenticatedRequest) {
    userIdOf(request);
    return this.marketplace.listCategories();
  }

  @Header('Cache-Control', 'no-store')
  @Get('products')
  listProducts(@Req() request: AuthenticatedRequest, @Query() query: Record<string, unknown>) {
    return this.marketplace.listProducts(userIdOf(request), query);
  }

  @Header('Cache-Control', 'no-store')
  @Get('products/:id/media/:mediaId')
  getProductMedia(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('mediaId') mediaId: string,
  ) {
    return this.marketplace.getProductMediaGrant(userIdOf(request), id, mediaId);
  }

  @Header('Cache-Control', 'no-store')
  @Get('products/:id')
  getProduct(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.marketplace.getProduct(userIdOf(request), id);
  }

  @Header('Cache-Control', 'no-store')
  @Get('seller/shop')
  getSellerShop(@Req() request: AuthenticatedRequest) {
    return this.marketplace.getSellerShop(userIdOf(request));
  }

  @Header('Cache-Control', 'no-store')
  @Post('seller/shop')
  createSellerShop(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.marketplace.createSellerShop(userIdOf(request), body);
  }

  @Header('Cache-Control', 'no-store')
  @Get('seller/products')
  listSellerProducts(@Req() request: AuthenticatedRequest) {
    return this.marketplace.listSellerProducts(userIdOf(request));
  }

  @Header('Cache-Control', 'no-store')
  @Post('seller/products')
  createSellerProductDraft(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    return this.marketplace.createSellerProductDraft(userIdOf(request), body);
  }

  @Header('Cache-Control', 'no-store')
  @Post('seller/products/:id/publish')
  publishSellerProduct(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.marketplace.publishSellerProduct(userIdOf(request), id);
  }

  @Header('Cache-Control', 'no-store')
  @Post('seller/products/:id/unlist')
  unlistSellerProduct(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.marketplace.unlistSellerProduct(userIdOf(request), id);
  }
}

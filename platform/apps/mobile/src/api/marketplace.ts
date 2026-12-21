import { invalidateIdentitySession } from '../security/identity-session';
import {
  EXPECTED_API_VERSION,
  readErrorEnvelope,
  resolveApiBaseUrl,
  unwrapSuccessEnvelope,
} from './health';
import type { IdentityApiOptions } from './identity';

export interface MarketplaceCategory {
  readonly id: string;
  readonly name: string;
  readonly productCount: number;
}
export interface MarketplaceCategoryPage {
  readonly items: readonly MarketplaceCategory[];
}
export interface MarketplaceProduct {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: { readonly id: string; readonly name: string };
  readonly priceMinor: string;
  readonly currency: 'NGN';
  readonly condition: 'new' | 'used' | 'refurbished';
  readonly stockQuantity: number;
  readonly mediaAssetIds: readonly string[];
  readonly seller: {
    readonly userId: string;
    readonly shopId: string;
    readonly shopName: string;
    readonly slug: string;
    readonly location: string;
    readonly verificationState: 'verified';
  };
  readonly createdAt: string;
}
export interface MarketplaceProductPage {
  readonly items: readonly MarketplaceProduct[];
  readonly nextCursor: string | null;
}
export type MarketplaceShopVerificationState = 'pending' | 'verified' | 'rejected';
export type MarketplaceSellerProductStatus = 'draft' | 'published' | 'unlisted' | 'removed';
export interface MarketplaceSellerShop {
  readonly id: string;
  readonly ownerUserId: string;
  readonly shopName: string;
  readonly slug: string;
  readonly category: { readonly id: string; readonly name: string };
  readonly description: string;
  readonly location: string;
  readonly verificationState: MarketplaceShopVerificationState;
  readonly createdAt: string;
}
export interface MarketplaceSellerProduct {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: { readonly id: string; readonly name: string };
  readonly priceMinor: string;
  readonly currency: 'NGN';
  readonly condition: 'new' | 'used' | 'refurbished';
  readonly stockQuantity: number;
  readonly mediaAssetIds: readonly string[];
  readonly status: MarketplaceSellerProductStatus;
  readonly seller: {
    readonly userId: string;
    readonly shopId: string;
    readonly shopName: string;
    readonly slug: string;
    readonly location: string;
    readonly verificationState: MarketplaceShopVerificationState;
  };
  readonly createdAt: string;
}
export interface MarketplaceSellerProductPage {
  readonly items: readonly MarketplaceSellerProduct[];
}
export interface CreateMarketplaceShopInput {
  readonly shopName: string;
  readonly category: string;
  readonly description?: string;
  readonly location?: string;
}
export interface CreateMarketplaceProductDraftInput {
  readonly title: string;
  readonly description?: string;
  readonly category: string;
  /** Price in kobo, represented as an integer string to avoid floating point loss. */
  readonly priceMinor: string;
  readonly stockQuantity: number;
  readonly condition?: 'new' | 'used' | 'refurbished';
  readonly mediaAssetIds?: readonly string[];
}

export class MarketplaceApiError extends Error {
  constructor(readonly code: string, readonly status: number, message: string) {
    super(message);
    this.name = 'MarketplaceApiError';
  }
}

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{40,64}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CATEGORY_PATTERN = /^(fashion|beauty|tech|home-art|food-dining)$/;
const DEFAULT_TIMEOUT_MS = 8000;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}
function isCategory(value: unknown): value is MarketplaceCategory {
  const item = asRecord(value);
  return item !== null && typeof item.id === 'string' && CATEGORY_PATTERN.test(item.id) &&
    typeof item.name === 'string' && typeof item.productCount === 'number' &&
    Number.isSafeInteger(item.productCount) && item.productCount >= 0;
}
function isCategoryValue(value: unknown): value is { readonly id: string; readonly name: string } {
  const item = asRecord(value);
  return item !== null && typeof item.id === 'string' && CATEGORY_PATTERN.test(item.id) && typeof item.name === 'string';
}
function isProduct(value: unknown): value is MarketplaceProduct {
  const item = asRecord(value);
  const category = asRecord(item?.category);
  const seller = asRecord(item?.seller);
  return item !== null && typeof item.id === 'string' && UUID_PATTERN.test(item.id) &&
    typeof item.title === 'string' && typeof item.description === 'string' &&
    category !== null && typeof category.id === 'string' && CATEGORY_PATTERN.test(category.id) &&
    typeof category.name === 'string' && typeof item.priceMinor === 'string' &&
    /^[1-9][0-9]{0,14}$/.test(item.priceMinor) && item.currency === 'NGN' &&
    (item.condition === 'new' || item.condition === 'used' || item.condition === 'refurbished') &&
    typeof item.stockQuantity === 'number' && Number.isSafeInteger(item.stockQuantity) && item.stockQuantity >= 0 &&
    Array.isArray(item.mediaAssetIds) && item.mediaAssetIds.every((id) => typeof id === 'string' && UUID_PATTERN.test(id)) &&
    seller !== null && typeof seller.userId === 'string' && UUID_PATTERN.test(seller.userId) &&
    typeof seller.shopId === 'string' && UUID_PATTERN.test(seller.shopId) &&
    typeof seller.shopName === 'string' && typeof seller.slug === 'string' &&
    typeof seller.location === 'string' && seller.verificationState === 'verified' && isDate(item.createdAt);
}
function isSellerShop(value: unknown): value is MarketplaceSellerShop {
  const item = asRecord(value);
  return item !== null && typeof item.id === 'string' && UUID_PATTERN.test(item.id) &&
    typeof item.ownerUserId === 'string' && UUID_PATTERN.test(item.ownerUserId) &&
    typeof item.shopName === 'string' && typeof item.slug === 'string' &&
    isCategoryValue(item.category) && typeof item.description === 'string' &&
    typeof item.location === 'string' &&
    (item.verificationState === 'pending' || item.verificationState === 'verified' || item.verificationState === 'rejected') &&
    isDate(item.createdAt);
}
function isSellerProduct(value: unknown): value is MarketplaceSellerProduct {
  const item = asRecord(value);
  const category = asRecord(item?.category);
  const seller = asRecord(item?.seller);
  return item !== null && typeof item.id === 'string' && UUID_PATTERN.test(item.id) &&
    typeof item.title === 'string' && typeof item.description === 'string' &&
    category !== null && typeof category.id === 'string' && CATEGORY_PATTERN.test(category.id) &&
    typeof category.name === 'string' && typeof item.priceMinor === 'string' &&
    /^[1-9][0-9]{0,14}$/.test(item.priceMinor) && item.currency === 'NGN' &&
    (item.condition === 'new' || item.condition === 'used' || item.condition === 'refurbished') &&
    typeof item.stockQuantity === 'number' && Number.isSafeInteger(item.stockQuantity) && item.stockQuantity >= 0 &&
    Array.isArray(item.mediaAssetIds) && item.mediaAssetIds.every((id) => typeof id === 'string' && UUID_PATTERN.test(id)) &&
    (item.status === 'draft' || item.status === 'published' || item.status === 'unlisted' || item.status === 'removed') &&
    seller !== null && typeof seller.userId === 'string' && UUID_PATTERN.test(seller.userId) &&
    typeof seller.shopId === 'string' && UUID_PATTERN.test(seller.shopId) &&
    typeof seller.shopName === 'string' && typeof seller.slug === 'string' &&
    typeof seller.location === 'string' &&
    (seller.verificationState === 'pending' || seller.verificationState === 'verified' || seller.verificationState === 'rejected') &&
    isDate(item.createdAt);
}
function isProductPage(value: unknown): value is MarketplaceProductPage {
  const page = asRecord(value);
  return page !== null && Array.isArray(page.items) && page.items.every(isProduct) &&
    (page.nextCursor === null || typeof page.nextCursor === 'string');
}
function isCategoryPage(value: unknown): value is MarketplaceCategoryPage {
  const page = asRecord(value);
  return page !== null && Array.isArray(page.items) && page.items.every(isCategory);
}
function isSellerShopResult(value: unknown): value is { readonly shop: MarketplaceSellerShop | null } {
  const result = asRecord(value);
  return result !== null && (result.shop === null || isSellerShop(result.shop));
}
function isSellerShopCreated(value: unknown): value is { readonly shop: MarketplaceSellerShop } {
  const result = asRecord(value);
  return result !== null && isSellerShop(result.shop);
}
function isSellerProductPage(value: unknown): value is MarketplaceSellerProductPage {
  const result = asRecord(value);
  return result !== null && Array.isArray(result.items) && result.items.every(isSellerProduct);
}
function isSellerProductResult(value: unknown): value is { readonly product: MarketplaceSellerProduct } {
  const result = asRecord(value);
  return result !== null && isSellerProduct(result.product);
}
function safeMessage(code: string | null, status: number): string {
  if (code === 'UNAUTHENTICATED') return 'Your FYNX sign-in has expired. Sign in again to use Seller Centre.';
  if (code === 'VALIDATION_FAILED') return 'Check the information you entered and try again.';
  if (code === 'NOT_FOUND') return 'This Marketplace listing is no longer available.';
  if (code === 'FORBIDDEN') return 'Your shop or listing is not approved for this action yet.';
  if (code === 'CONFLICT') return 'This seller action cannot be completed in the current shop or listing state.';
  if (status === 0) return 'FYNX could not reach Marketplace. Check your connection and try again.';
  return 'FYNX could not complete the Marketplace request (HTTP ' + status + '). Please try again.';
}
async function request<T>(
  options: IdentityApiOptions,
  path: string,
  token: string,
  validate: (value: unknown) => value is T,
  method: 'GET' | 'POST' = 'GET',
  payload?: Record<string, unknown>,
): Promise<T> {
  if (!TOKEN_PATTERN.test(token)) throw new MarketplaceApiError('INVALID_TOKEN', 0, 'Sign in again to use Marketplace.');
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  let response: Response;
  let body: unknown = null;
  try {
    response = await fetchImpl(baseUrl + path, {
      method,
      headers: {
        accept: 'application/json',
        authorization: 'Bearer ' + token,
        ...(payload === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
      cache: 'no-store',
      signal: controller.signal,
    });
    const responseText = await response.text();
    try { body = responseText === '' ? null : JSON.parse(responseText) as unknown; }
    catch { throw new MarketplaceApiError('INVALID_RESPONSE', response.status, 'Marketplace returned an unreadable response.'); }
  } catch (error) {
    if (error instanceof MarketplaceApiError) throw error;
    throw new MarketplaceApiError(controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR', 0, safeMessage(null, 0));
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    const error = readErrorEnvelope(body);
    if (response.status === 401) await invalidateIdentitySession();
    throw new MarketplaceApiError(error.code ?? 'HTTP_ERROR', response.status, safeMessage(error.code, response.status));
  }
  const unwrapped = unwrapSuccessEnvelope(body);
  if (!unwrapped.ok || unwrapped.envelope.apiVersion !== EXPECTED_API_VERSION) {
    throw new MarketplaceApiError('API_CONTRACT', response.status, 'Marketplace returned an unsupported response.');
  }
  const data: unknown = unwrapped.envelope.data;
  if (!validate(data)) throw new MarketplaceApiError('API_CONTRACT', response.status, 'Marketplace returned incomplete information.');
  return data;
}

export async function listMarketplaceCategories(token: string, options: IdentityApiOptions = {}): Promise<MarketplaceCategoryPage> {
  return request(options, '/marketplace/categories', token, isCategoryPage);
}
export async function listMarketplaceProducts(
  token: string,
  query: { readonly q?: string; readonly category?: string; readonly limit?: number; readonly cursor?: string | null } = {},
  options: IdentityApiOptions = {},
): Promise<MarketplaceProductPage> {
  const limit = query.limit ?? 20;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new MarketplaceApiError('INVALID_LIMIT', 0, 'The Marketplace page size is invalid.');
  const search = query.q?.trim() ?? '';
  if (search.length > 80) throw new MarketplaceApiError('INVALID_SEARCH', 0, 'Search is limited to 80 characters.');
  if (query.category !== undefined && query.category !== 'all' && !CATEGORY_PATTERN.test(query.category)) {
    throw new MarketplaceApiError('INVALID_CATEGORY', 0, 'Choose a valid Marketplace category.');
  }
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  if (search.length > 0) params.set('q', search);
  if (query.category !== undefined && query.category !== 'all') params.set('category', query.category);
  if (query.cursor) params.set('cursor', query.cursor);
  return request(options, '/marketplace/products?' + params.toString(), token, isProductPage);
}
export async function getMarketplaceProduct(token: string, id: string, options: IdentityApiOptions = {}): Promise<MarketplaceProduct> {
  if (!UUID_PATTERN.test(id)) throw new MarketplaceApiError('INVALID_ID', 0, 'The product reference is invalid.');
  return request(options, '/marketplace/products/' + encodeURIComponent(id), token, isProduct);
}

export interface MarketplaceProductMediaGrant {
  readonly assetId: string;
  readonly url: string;
  readonly expiresAt: string;
}
function isProductMediaGrant(value: unknown): value is MarketplaceProductMediaGrant {
  const grant = asRecord(value);
  return grant !== null &&
    typeof grant.assetId === 'string' &&
    UUID_PATTERN.test(grant.assetId) &&
    typeof grant.url === 'string' &&
    /^https:\/\//i.test(grant.url) &&
    typeof grant.expiresAt === 'string' &&
    Number.isFinite(Date.parse(grant.expiresAt)) &&
    Date.parse(grant.expiresAt) > Date.now();
}
export async function getMarketplaceProductMediaDownloadUrl(
  token: string,
  productId: string,
  mediaId: string,
  options: IdentityApiOptions = {},
): Promise<MarketplaceProductMediaGrant> {
  if (!UUID_PATTERN.test(productId) || !UUID_PATTERN.test(mediaId)) {
    throw new MarketplaceApiError('INVALID_ID', 0, 'The product media reference is invalid.');
  }
  return request(
    options,
    '/marketplace/products/' + encodeURIComponent(productId) + '/media/' + encodeURIComponent(mediaId),
    token,
    isProductMediaGrant,
  );
}
export async function getSellerShop(token: string, options: IdentityApiOptions = {}) {
  return request(options, '/marketplace/seller/shop', token, isSellerShopResult);
}
export async function createSellerShop(
  token: string,
  input: CreateMarketplaceShopInput,
  options: IdentityApiOptions = {},
): Promise<{ readonly shop: MarketplaceSellerShop }> {
  return request(options, '/marketplace/seller/shop', token, isSellerShopCreated, 'POST', {
    shopName: input.shopName,
    category: input.category,
    description: input.description ?? '',
    location: input.location ?? '',
  });
}
export async function listSellerProducts(token: string, options: IdentityApiOptions = {}): Promise<MarketplaceSellerProductPage> {
  return request(options, '/marketplace/seller/products', token, isSellerProductPage);
}
export async function createSellerProductDraft(
  token: string,
  input: CreateMarketplaceProductDraftInput,
  options: IdentityApiOptions = {},
): Promise<{ readonly product: MarketplaceSellerProduct }> {
  return request(options, '/marketplace/seller/products', token, isSellerProductResult, 'POST', {
    title: input.title,
    description: input.description ?? '',
    category: input.category,
    priceMinor: input.priceMinor,
    stockQuantity: input.stockQuantity,
    condition: input.condition ?? 'new',
    mediaAssetIds: input.mediaAssetIds ?? [],
  });
}
export async function publishSellerProduct(token: string, id: string, options: IdentityApiOptions = {}) {
  if (!UUID_PATTERN.test(id)) throw new MarketplaceApiError('INVALID_ID', 0, 'The product reference is invalid.');
  return request(options, '/marketplace/seller/products/' + encodeURIComponent(id) + '/publish', token, isSellerProductResult, 'POST', {});
}
export async function unlistSellerProduct(token: string, id: string, options: IdentityApiOptions = {}) {
  if (!UUID_PATTERN.test(id)) throw new MarketplaceApiError('INVALID_ID', 0, 'The product reference is invalid.');
  return request(options, '/marketplace/seller/products/' + encodeURIComponent(id) + '/unlist', token, isSellerProductResult, 'POST', {});
}

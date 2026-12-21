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
function isProductPage(value: unknown): value is MarketplaceProductPage {
  const page = asRecord(value);
  return page !== null && Array.isArray(page.items) && page.items.every(isProduct) &&
    (page.nextCursor === null || typeof page.nextCursor === 'string');
}
function isCategoryPage(value: unknown): value is MarketplaceCategoryPage {
  const page = asRecord(value);
  return page !== null && Array.isArray(page.items) && page.items.every(isCategory);
}
function safeMessage(code: string | null, status: number): string {
  if (code === 'UNAUTHENTICATED') return 'Your FYNX sign-in has expired. Sign in again to browse Marketplace.';
  if (code === 'VALIDATION_FAILED') return 'Check your Marketplace search or category and try again.';
  if (code === 'NOT_FOUND') return 'This Marketplace listing is no longer available.';
  if (status === 0) return 'FYNX could not reach Marketplace. Check your connection and try again.';
  return 'FYNX could not load Marketplace (HTTP ' + status + '). Please try again.';
}
async function request<T>(options: IdentityApiOptions, path: string, token: string, validate: (value: unknown) => value is T): Promise<T> {
  if (!TOKEN_PATTERN.test(token)) throw new MarketplaceApiError('INVALID_TOKEN', 0, 'Sign in again to browse Marketplace.');
  const baseUrl = resolveApiBaseUrl(options.baseUrl);
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  let response: Response;
  let body: unknown = null;
  try {
    response = await fetchImpl(baseUrl + path, {
      method: 'GET',
      headers: { accept: 'application/json', authorization: 'Bearer ' + token },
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
  if (!validate(data)) throw new MarketplaceApiError('API_CONTRACT', response.status, 'Marketplace returned incomplete listing information.');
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

import { routes, type TabKey } from '@fynx/design-tokens';

/**
 * Route contract shared by the native Expo Router tree and the web preview.
 * Create remains a fifth tab-bar action, but is a modal overlay rather than a
 * member of the tab navigator. Marketplace and Seller Centre are nested in the
 * Discover tab; Notifications is a server-backed destination from Home/Discover.
 */
export const stackRoutes = ['marketplace', 'sellerCentre', 'notifications', 'notificationPreferences'] as const;
export type StackRouteId = (typeof stackRoutes)[number];
export type StackTabKey = Exclude<TabKey, 'create'>;
export type BaseRouteId = StackTabKey | StackRouteId;
export type RouteId = TabKey | StackRouteId;

export const paths: Readonly<Record<RouteId, string>> = routes;

export const deepLinkScheme = 'fynx';
export const universalLinkHosts: readonly string[] = ['fynx.app', 'www.fynx.app'];
export const localLinkHosts: readonly string[] = ['localhost', '127.0.0.1'];

export interface DeepLink {
  readonly route: RouteId;
  readonly path: string;
  readonly params: Readonly<Record<string, string>>;
}

/** Parent of every stack destination. */
export const parentOf: Readonly<Record<StackRouteId, BaseRouteId>> = Object.freeze({
  marketplace: 'discover',
  sellerCentre: 'marketplace',
  notifications: 'home',
  notificationPreferences: 'me',
});

const sensitiveQueryKeys = new Set([
  'access_token', 'refresh_token', 'id_token', 'token', 'authorization', 'password',
  'secret', 'api_key', 'email', 'phone', 'phone_number', 'message', 'message_text',
  'user_id', 'account_id', 'device_id', 'session_id', 'order_value', 'enforcement_reason',
]);

export function isTabRoute(route: RouteId): route is StackTabKey {
  return route === 'home' || route === 'discover' || route === 'messages' || route === 'me';
}

export function isStackRoute(route: RouteId): route is StackRouteId {
  return route === 'marketplace' || route === 'sellerCentre' || route === 'notifications' || route === 'notificationPreferences';
}

/** Stack ancestors that must exist underneath a destination, outermost first. */
export function ancestorsOf(route: StackRouteId): readonly StackRouteId[] {
  const parent = parentOf[route];
  return isStackRoute(parent) ? [...ancestorsOf(parent), parent] : [];
}

/** The tab navigator that owns a stack destination. */
export function tabAncestorOf(route: StackRouteId): StackTabKey {
  const parent = parentOf[route];
  if (isTabRoute(parent)) return parent;
  if (isStackRoute(parent)) return tabAncestorOf(parent);
  throw new Error('Route has no owning tab.');
}

/** Back fallback for a root tab; stack routes use their declared parent. */
export function backFallback(route: RouteId): BaseRouteId | null {
  if (route === 'create') return null;
  if (isStackRoute(route)) return parentOf[route];
  return route === 'home' ? null : 'home';
}

function normalizePath(raw: string): string {
  const withoutQuery = raw.split('?')[0] ?? '';
  const withoutHash = withoutQuery.split('#')[0] ?? '';
  const trimmed = withoutHash.trim();
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : '/' + trimmed;
  const collapsed = withLeadingSlash.replace(/\/{2,}/gu, '/');
  const withoutTrailingSlash = collapsed.length > 1 ? collapsed.replace(/\/+$/u, '') : collapsed;
  return withoutTrailingSlash === '' ? '/' : withoutTrailingSlash;
}

const pathTable: readonly (readonly [RouteId, string])[] = (
  Object.keys(paths) as RouteId[]
).map((route) => [route, paths[route].toLowerCase()] as const);

/** Resolve a URL path to a registered route. Unknown paths are never guessed. */
export function routeFromPath(rawPath: string): RouteId | null {
  const normalized = normalizePath(rawPath).toLowerCase();
  if (normalized === '/' || normalized === '/index') return 'home';
  for (const [route, path] of pathTable) {
    if (path === normalized) return route;
  }
  return null;
}

/**
 * Parse FYNX scheme and reserved HTTPS links. Credentials, personal data and
 * fragments are rejected so deep links cannot become a side channel for secrets.
 */
export function parseDeepLink(url: string): DeepLink | null {
  if (typeof url !== 'string' || url.trim() === '') return null;

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }

  if (parsed.hash !== '') return null;
  for (const key of parsed.searchParams.keys()) {
    if (sensitiveQueryKeys.has(key.toLowerCase())) return null;
  }

  let rawPath: string;
  if (parsed.protocol === deepLinkScheme + ':') {
    rawPath = parsed.host === '' ? parsed.pathname : '/' + parsed.host + parsed.pathname;
  } else if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
    const host = parsed.hostname.toLowerCase();
    const allowedHosts =
      parsed.protocol === 'https:' ? [...universalLinkHosts, ...localLinkHosts] : localLinkHosts;
    if (!allowedHosts.includes(host)) return null;
    rawPath = parsed.pathname;
  } else {
    return null;
  }

  const route = routeFromPath(rawPath);
  if (route === null) return null;

  const params: Record<string, string> = {};
  parsed.searchParams.forEach((value, key) => { params[key] = value; });
  return { route, path: paths[route], params };
}

export function deepLinkFor(route: RouteId): string {
  return deepLinkScheme + '://' + paths[route].replace(/^\//u, '');
}

import { routes, type TabKey } from '@fynx/design-tokens';

/**
 * Route table for the shell. The path strings themselves come from the shared
 * design tokens (`routes`), so the Expo Router tree, the preview host, the
 * deep-link parser and the tests cannot drift apart: there is exactly one
 * source for `/home`, `/discover`, `/discover/marketplace` and so on.
 *
 * Structure decisions encoded here (Phase 1, unchanged):
 * - five tabs: Home | Discover | Create | Messages | Me
 * - Marketplace is a stack destination reached from Discover (and other
 *   contextual entry points), never a sixth tab
 * - Seller Centre is a stack destination *inside* Marketplace
 */
export const stackRoutes = ['marketplace', 'sellerCentre', 'notificationPreferences'] as const;
export type StackRouteId = (typeof stackRoutes)[number];
export type RouteId = TabKey | StackRouteId;

export const paths: Readonly<Record<RouteId, string>> = routes;

/** Deep-link scheme registered in app.json. */
export const deepLinkScheme = 'fynx';
/** Universal-link hosts reserved for the FYNX domain (not yet provisioned). */
export const universalLinkHosts: readonly string[] = ['fynx.app', 'www.fynx.app'];
/** Development hosts accepted so a local preview URL can resolve the same routes. */
export const localLinkHosts: readonly string[] = ['localhost', '127.0.0.1'];

export interface DeepLink {
  readonly route: RouteId;
  readonly path: string;
  readonly params: Readonly<Record<string, string>>;
}

/** Parent of every stack destination, used for Back and for rebuilding the stack. */
export const parentOf: Readonly<Record<StackRouteId, RouteId>> = Object.freeze({
  marketplace: 'discover',
  sellerCentre: 'marketplace',
  notificationPreferences: 'me',
});

export function isTabRoute(route: RouteId): route is TabKey {
  return route === 'home' || route === 'discover' || route === 'create' || route === 'messages' || route === 'me';
}

export function isStackRoute(route: RouteId): route is StackRouteId {
  return !isTabRoute(route);
}

/** Ancestors that must exist underneath a stack destination, outermost first. */
export function ancestorsOf(route: StackRouteId): readonly RouteId[] {
  const parent = parentOf[route];
  return isStackRoute(parent) ? [...ancestorsOf(parent), parent] : [];
}

/**
 * The tab a stack destination belongs to. Marketplace and Seller Centre both
 * resolve to Discover, which is what the tab bar highlights while they are open
 * — the structure stays visible instead of the shell pretending Marketplace is
 * a sixth top-level destination.
 */
export function tabAncestorOf(route: StackRouteId): TabKey {
  const parent = parentOf[route];
  return isTabRoute(parent) ? parent : tabAncestorOf(parent);
}

/**
 * Where Back goes when the navigation stack is empty. A tab falls back to Home
 * so Back from a tab is never a dead end, and Home itself reports `null` so the
 * host can exit or hand back to the platform.
 */
export function backFallback(route: RouteId): RouteId | null {
  if (isStackRoute(route)) {
    return parentOf[route];
  }
  return route === 'home' ? null : 'home';
}

function normalizePath(raw: string): string {
  const withoutQuery = raw.split('?')[0] ?? '';
  const withoutHash = withoutQuery.split('#')[0] ?? '';
  const trimmed = withoutHash.trim();
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/gu, '/');
  const withoutTrailingSlash = collapsed.length > 1 ? collapsed.replace(/\/+$/u, '') : collapsed;
  return withoutTrailingSlash === '' ? '/' : withoutTrailingSlash;
}

const pathTable: readonly (readonly [RouteId, string])[] = (
  Object.keys(paths) as RouteId[]
).map((route) => [route, paths[route].toLowerCase()] as const);

/** Resolve a URL path to a route id. Unknown paths return `null` (never a guessed screen). */
export function routeFromPath(rawPath: string): RouteId | null {
  const normalized = normalizePath(rawPath).toLowerCase();
  if (normalized === '/' || normalized === '/index') {
    return 'home';
  }
  for (const [route, path] of pathTable) {
    if (path === normalized) {
      return route;
    }
  }
  return null;
}

/**
 * Parse `fynx://` and reserved `https://` links into a route plus query params.
 * Anything else (unknown scheme, unknown host, unknown path) returns `null` so
 * an unrecognised link lands on the not-found state instead of a random screen.
 */
export function parseDeepLink(url: string): DeepLink | null {
  if (typeof url !== 'string' || url.trim() === '') {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }

  let rawPath: string;
  if (parsed.protocol === `${deepLinkScheme}:`) {
    rawPath = parsed.host === '' ? parsed.pathname : `/${parsed.host}${parsed.pathname}`;
  } else if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
    const host = parsed.hostname.toLowerCase();
    if (![...universalLinkHosts, ...localLinkHosts].includes(host)) {
      return null;
    }
    rawPath = parsed.pathname;
  } else {
    return null;
  }

  const route = routeFromPath(rawPath);
  if (route === null) {
    return null;
  }

  const params: Record<string, string> = {};
  parsed.searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return { route, path: paths[route], params };
}

/** Canonical shareable link for a route. */
export function deepLinkFor(route: RouteId): string {
  return `${deepLinkScheme}://${paths[route].replace(/^\//u, '')}`;
}

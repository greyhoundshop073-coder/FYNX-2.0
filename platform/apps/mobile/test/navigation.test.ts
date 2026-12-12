/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  ancestorsOf,
  backFallback,
  deepLinkFor,
  parseDeepLink,
  paths,
  routeFromPath,
  stackRoutes,
  tabAncestorOf,
  type RouteId,
} from '../src/navigation/paths';
import {
  activeRoute,
  canGoBack,
  goBack,
  hrefFor,
  initialNavState,
  navigate,
  navigateToDeepLink,
  tabFromPath,
  type NavState,
} from '../src/navigation/navigator';

/** Every route file Expo Router serves, collected at test time from app/. */
const routeFiles = Object.keys(import.meta.glob('../app/**/*.tsx'));

function expectedRouteFile(route: RouteId): string {
  const path = paths[route].replace(/^\//u, '');
  if (stackRoutes.includes(route as never)) {
    return `../app/${path}/index.tsx`;
  }
  return `../app/(tabs)/${path}.tsx`;
}

describe('route registry', () => {
  it('maps each route id to its approved path', () => {
    expect(paths.home).toBe('/home');
    expect(paths.discover).toBe('/discover');
    expect(paths.create).toBe('/create');
    expect(paths.messages).toBe('/messages');
    expect(paths.me).toBe('/me');
    expect(paths.notifications).toBe('/notifications');
    expect(paths.marketplace).toBe('/discover/marketplace');
    expect(paths.sellerCentre).toBe('/discover/marketplace/seller-centre');
  });

  it('keeps Marketplace inside Discover and Seller Centre inside Marketplace', () => {
    expect(ancestorsOf('marketplace')).toEqual([]);
    expect(ancestorsOf('sellerCentre')).toEqual(['marketplace']);
    expect(tabAncestorOf('marketplace')).toBe('discover');
    expect(tabAncestorOf('sellerCentre')).toBe('discover');
    expect(ancestorsOf('notifications')).toEqual([]);
    expect(tabAncestorOf('notifications')).toBe('home');
  });

  it('has a real Expo Router file for every registered route', () => {
    const missing = (Object.keys(paths) as RouteId[]).filter(
      (route) => !routeFiles.includes(expectedRouteFile(route)),
    );
    expect(missing).toEqual([]);
    // Guard against the test passing because the glob found nothing.
    expect(routeFiles.length).toBeGreaterThanOrEqual(7);
  });
});

describe('deep links', () => {
  it('opens Seller Centre from the app scheme with its parents intact', () => {
    const link = parseDeepLink('fynx://discover/marketplace/seller-centre');
    expect(link?.route).toBe('sellerCentre');
    expect(link?.path).toBe('/discover/marketplace/seller-centre');
  });

  it('accepts the reserved https host and query params', () => {
    const link = parseDeepLink('https://fynx.app/discover/marketplace?category=phones');
    expect(link?.route).toBe('marketplace');
    expect(link?.params.category).toBe('phones');
  });

  it('accepts a local preview origin for the same routes', () => {
    expect(parseDeepLink('http://localhost:5173/discover')?.route).toBe('discover');
  });

  it('rejects foreign hosts, unknown paths, unknown schemes and junk', () => {
    expect(parseDeepLink('https://evil.example/discover')).toBeNull();
    expect(parseDeepLink('fynx://discover/nope')).toBeNull();
    expect(parseDeepLink('ftp://fynx.app/discover')).toBeNull();
    expect(parseDeepLink('')).toBeNull();
    expect(parseDeepLink('not a url')).toBeNull();
  });

  it('treats the root path as Home and produces canonical share links', () => {
    expect(routeFromPath('/')).toBe('home');
    expect(routeFromPath('/discover/marketplace/')).toBe('marketplace');
    expect(deepLinkFor('sellerCentre')).toBe('fynx://discover/marketplace/seller-centre');
    expect(tabFromPath('/discover/marketplace')).toBeNull();
    expect(tabFromPath('/me')).toBe('me');
  });
});

describe('navigation model', () => {
  it('switches tabs and clears the stack', () => {
    const onMarketplace = navigate(initialNavState, 'marketplace');
    expect(onMarketplace.stack).toEqual(['marketplace']);

    const onMe = navigate(onMarketplace, 'me');
    expect(onMe).toEqual({ tab: 'me', stack: [], origin: 'me' });
    expect(activeRoute(onMe)).toBe('me');
  });

  it('pushes Seller Centre with Marketplace underneath and highlights Discover', () => {
    const state = navigate(initialNavState, 'sellerCentre');
    expect(state.tab).toBe('discover');
    expect(state.stack).toEqual(['marketplace', 'sellerCentre']);
    expect(activeRoute(state)).toBe('sellerCentre');
  });

  it('returns to the tab the user came from when Back leaves Marketplace', () => {
    const fromMessages = navigate(navigate(initialNavState, 'messages'), 'marketplace');
    expect(fromMessages.tab).toBe('discover');

    const back = goBack(fromMessages);
    expect(back).toEqual({ tab: 'messages', stack: [], origin: 'messages' });
  });

  it('pops Seller Centre back to Marketplace, never to a tab', () => {
    const state = navigate(navigate(initialNavState, 'home'), 'sellerCentre');
    const back = goBack(state);
    expect(back).not.toBeNull();
    expect(activeRoute(back as NavState)).toBe('marketplace');
    expect((back as NavState).stack).toEqual(['marketplace']);
  });

  it('opens Notifications from the current tab and returns to that exact tab', () => {
    const fromMe = navigate(navigate(initialNavState, 'me'), 'notifications');
    expect(fromMe.tab).toBe('me');
    expect(fromMe.stack).toEqual(['notifications']);
    expect(activeRoute(fromMe)).toBe('notifications');
    expect(goBack(fromMe)).toEqual({ tab: 'me', stack: [], origin: 'me' });
  });

  it('keeps the previous stack destination underneath Notifications', () => {
    const fromMarketplace = navigate(navigate(initialNavState, 'marketplace'), 'notifications');
    expect(fromMarketplace.stack).toEqual(['marketplace', 'notifications']);
    expect(activeRoute(goBack(fromMarketplace) as NavState)).toBe('marketplace');
  });

  it('reports when Back has no in-app destination instead of trapping the user', () => {
    expect(canGoBack(initialNavState)).toBe(false);
    expect(goBack(initialNavState)).toBeNull();
    expect(canGoBack(navigate(initialNavState, 'discover'))).toBe(true);
    expect(backFallback('home')).toBeNull();
    expect(backFallback('sellerCentre')).toBe('marketplace');
  });

  it('applies deep links through the same rules and rejects unknown ones', () => {
    const state = navigateToDeepLink(initialNavState, 'fynx://discover/marketplace/seller-centre');
    expect(state?.stack).toEqual(['marketplace', 'sellerCentre']);

    expect(navigateToDeepLink(initialNavState, 'fynx://unknown')).toBeNull();
    expect(navigateToDeepLink(initialNavState, 'fynx://notifications')?.stack).toEqual(['notifications']);
    expect(hrefFor('marketplace')).toBe('/discover/marketplace');
  });
});

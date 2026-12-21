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
import { resolveHomeFeedMode } from '../src/navigation/home-feed';
import {
  activeRoute,
  canGoBack,
  goBack,
  hrefFor,
  initialNavState,
  MAX_STACK_DEPTH,
  navigate,
  navigateToDeepLink,
  tabFromPath,
  underlyingRoute,
} from '../src/navigation/navigator';

const routeFiles = Object.keys(import.meta.glob('../app/**/*.tsx'));

function expectedRouteFile(route: RouteId): string {
  switch (route) {
    case 'create':
      return '../app/create.tsx';
    case 'discover':
      return '../app/(tabs)/discover/index.tsx';
    case 'marketplace':
      return '../app/(tabs)/discover/marketplace/index.tsx';
    case 'sellerCentre':
      return '../app/(tabs)/discover/marketplace/seller-centre/index.tsx';
    case 'notifications':
      return '../app/notifications/index.tsx';
    case 'notificationPreferences':
      return '../app/me/settings/notifications/index.tsx';
    case 'home':
    case 'messages':
    case 'me':
      return `../app/(tabs)/${paths[route].replace(/^\//u, '')}.tsx`;
  }
}

describe('route registry', () => {
  it('maps every implemented route id to its approved path', () => {
    expect(paths.home).toBe('/home');
    expect(paths.discover).toBe('/discover');
    expect(paths.create).toBe('/create');
    expect(paths.messages).toBe('/messages');
    expect(paths.me).toBe('/me');
    expect(paths.marketplace).toBe('/discover/marketplace');
    expect(paths.sellerCentre).toBe('/discover/marketplace/seller-centre');
    expect(paths.notifications).toBe('/notifications');
    expect(paths.notificationPreferences).toBe('/me/settings/notifications');
    expect(stackRoutes).toEqual(['marketplace', 'sellerCentre', 'notifications', 'notificationPreferences']);
  });

  it('keeps Marketplace inside Discover and Seller Centre inside Marketplace', () => {
    expect(ancestorsOf('marketplace')).toEqual([]);
    expect(ancestorsOf('sellerCentre')).toEqual(['marketplace']);
    expect(tabAncestorOf('marketplace')).toBe('discover');
    expect(tabAncestorOf('sellerCentre')).toBe('discover');
    expect(ancestorsOf('notifications')).toEqual([]);
    expect(tabAncestorOf('notifications')).toBe('home');
    expect(ancestorsOf('notificationPreferences')).toEqual([]);
    expect(tabAncestorOf('notificationPreferences')).toBe('me');
  });

  it('has a real Expo Router file for every implemented shell route', () => {
    const missing = (Object.keys(paths) as RouteId[]).filter(
      (route) => !routeFiles.includes(expectedRouteFile(route)),
    );
    expect(missing).toEqual([]);
    expect(routeFiles.length).toBeGreaterThanOrEqual(8);
  });
});

describe('deep links', () => {
  it('opens Seller Centre from the app scheme with its parents intact', () => {
    const link = parseDeepLink('fynx://discover/marketplace/seller-centre');
    expect(link?.route).toBe('sellerCentre');
    expect(link?.path).toBe('/discover/marketplace/seller-centre');
  });

  it('accepts reserved https hosts and safe query parameters', () => {
    const link = parseDeepLink('https://fynx.app/discover/marketplace?category=phones');
    expect(link?.route).toBe('marketplace');
    expect(link?.params.category).toBe('phones');
  });

  it('accepts a local preview origin for the same routes', () => {
    expect(parseDeepLink('http://localhost:5173/discover')?.route).toBe('discover');
  });

  it('rejects foreign hosts, insecure universal links, unknown paths, unknown schemes and malformed links', () => {
    expect(parseDeepLink('https://evil.example/discover')).toBeNull();
    expect(parseDeepLink('http://fynx.app/discover')).toBeNull();
    expect(parseDeepLink('fynx://discover/nope')).toBeNull();
    expect(parseDeepLink('ftp://fynx.app/discover')).toBeNull();
    expect(parseDeepLink('')).toBeNull();
    expect(parseDeepLink('not a url')).toBeNull();
  });

  it('RT-006 rejects credentials, personal data and URL fragments', () => {
    expect(parseDeepLink('fynx://messages?access_token=secret')).toBeNull();
    expect(parseDeepLink('fynx://messages?email=person@example.com')).toBeNull();
    expect(parseDeepLink('fynx://messages#private-token')).toBeNull();
  });

  it('treats root as Home and maps nested routes to their owning tab', () => {
    expect(routeFromPath('/')).toBe('home');
    expect(routeFromPath('/discover/marketplace/')).toBe('marketplace');
    expect(routeFromPath('/notifications')).toBe('notifications');
    expect(routeFromPath('/me/settings/notifications')).toBe('notificationPreferences');
    expect(deepLinkFor('sellerCentre')).toBe('fynx://discover/marketplace/seller-centre');
    expect(tabFromPath('/discover/marketplace')).toBe('discover');
    expect(tabFromPath('/discover/marketplace/seller-centre')).toBe('discover');
    expect(tabFromPath('/create')).toBeNull();
    expect(tabFromPath('/me')).toBe('me');
  });
});

describe('navigation model', () => {
  it('RT-013 preserves each tab stack when switching tabs', () => {
    const onMarketplace = navigate(initialNavState, 'marketplace');
    expect(onMarketplace.stacks.discover).toEqual(['marketplace']);

    const onMessages = navigate(onMarketplace, 'messages');
    expect(onMessages.stacks.discover).toEqual(['marketplace']);
    expect(activeRoute(onMessages)).toBe('messages');

    const backToDiscover = goBack(onMessages);
    expect(backToDiscover?.tab).toBe('discover');
    expect(activeRoute(backToDiscover!)).toBe('marketplace');
  });

  it('RT-010 unwinds Seller Centre to Marketplace and then Discover', () => {
    const onSellerCentre = navigate(navigate(initialNavState, 'messages'), 'sellerCentre');
    expect(onSellerCentre.tab).toBe('discover');
    expect(onSellerCentre.stacks.discover).toEqual(['marketplace', 'sellerCentre']);

    const onMarketplace = goBack(onSellerCentre);
    expect(activeRoute(onMarketplace!)).toBe('marketplace');

    const onDiscover = goBack(onMarketplace!);
    expect(activeRoute(onDiscover!)).toBe('discover');

    const onMessages = goBack(onDiscover!);
    expect(onMessages?.tab).toBe('messages');
  });

  it.each(['home', 'discover', 'messages', 'me'] as const)(
    'RT-010/RT-011 returns through Discover before the %s entry tab',
    (entryTab) => {
      const onEntryTab = navigate(initialNavState, entryTab);
      const onMarketplace = navigate(onEntryTab, 'marketplace');
      expect(onMarketplace.tab).toBe('discover');

      const onDiscover = goBack(onMarketplace);
      expect(onDiscover?.tab).toBe('discover');
      expect(activeRoute(onDiscover!)).toBe('discover');

      if (entryTab !== 'discover') {
        const backToEntry = goBack(onDiscover!);
        expect(backToEntry?.tab).toBe(entryTab);
      }
    },
  );

  it('RT-014 re-selecting a tab pops its stack, then emits a scroll-to-top request at root', () => {
    const onMarketplace = navigate(initialNavState, 'marketplace');
    const onDiscoverRoot = navigate(onMarketplace, 'discover');
    expect(activeRoute(onDiscoverRoot)).toBe('discover');
    expect(onDiscoverRoot.stacks.discover).toEqual([]);
    expect(onDiscoverRoot.scrollToTopVersion).toBe(0);

    const scrollToTop = navigate(onDiscoverRoot, 'discover');
    expect(scrollToTop.scrollToTopVersion).toBe(1);
  });

  it('RT-015 opens Create as a sheet overlay and Back restores the exact underlying route', () => {
    const onMessages = navigate(initialNavState, 'messages');
    const onCreate = navigate(onMessages, 'create');
    expect(onCreate.tab).toBe('messages');
    expect(activeRoute(onCreate)).toBe('create');
    expect(underlyingRoute(onCreate)).toBe('messages');
    expect(goBack(onCreate)).toEqual(onMessages);
  });

  it('does not duplicate a stack route when the same destination is opened twice', () => {
    const once = navigate(initialNavState, 'marketplace');
    const twice = navigate(once, 'marketplace');
    expect(twice.stacks.discover).toEqual(['marketplace']);
  });

  it('RT-020 enforces the approved maximum stack depth', () => {
    const sellerCentre = navigate(initialNavState, 'sellerCentre');
    expect(MAX_STACK_DEPTH).toBe(6);
    expect(sellerCentre.stacks.discover.length).toBeLessThanOrEqual(MAX_STACK_DEPTH);
  });

  it('opens the server-backed notification centre from the shared header route and returns to Home', () => {
    const onNotifications = navigate(initialNavState, 'notifications');
    expect(activeRoute(onNotifications)).toBe('notifications');
    expect(goBack(onNotifications)?.tab).toBe('home');
    const onPreferences = navigate(initialNavState, 'notificationPreferences');
    expect(activeRoute(onPreferences)).toBe('notificationPreferences');
    expect(goBack(onPreferences)?.tab).toBe('me');
  });

  it('reports when Back has no in-app destination instead of trapping the user', () => {
    expect(canGoBack(initialNavState)).toBe(false);
    expect(goBack(initialNavState)).toBeNull();
    expect(canGoBack(navigate(initialNavState, 'discover'))).toBe(true);
    expect(backFallback('home')).toBeNull();
    expect(backFallback('sellerCentre')).toBe('marketplace');
    expect(backFallback('create')).toBeNull();
  });

  it('applies deep links through the same rules and rejects unknown ones', () => {
    const state = navigateToDeepLink(initialNavState, 'fynx://discover/marketplace/seller-centre');
    expect(state?.stacks.discover).toEqual(['marketplace', 'sellerCentre']);
    expect(navigateToDeepLink(initialNavState, 'fynx://unknown')).toBeNull();
    expect(hrefFor('marketplace')).toBe('/discover/marketplace');
  });
});


describe('Home feed URL state', () => {
  it('restores the Following filter from the canonical route parameter', () => {
    expect(resolveHomeFeedMode('following')).toBe('following');
    expect(resolveHomeFeedMode(['following'])).toBe('following');
  });

  it('defaults safely for missing, unknown or ambiguous feed parameters', () => {
    expect(resolveHomeFeedMode(undefined)).toBe('for-you');
    expect(resolveHomeFeedMode('')).toBe('for-you');
    expect(resolveHomeFeedMode('unknown')).toBe('for-you');
    expect(resolveHomeFeedMode(['following', 'for-you'])).toBe('for-you');
  });
});

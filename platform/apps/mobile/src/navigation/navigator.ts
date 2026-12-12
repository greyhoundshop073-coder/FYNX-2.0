import type { TabKey } from '@fynx/design-tokens';
import {
  ancestorsOf,
  backFallback,
  isTabRoute,
  parseDeepLink,
  paths,
  tabAncestorOf,
  type RouteId,
  type StackRouteId,
} from './paths';

/**
 * A tiny, framework-agnostic navigation model. The shipping app delegates to
 * Expo Router (see `app/`), but the same rules — a tab switch clears the stack,
 * stack destinations keep their parents, Back always has a defined destination —
 * are expressed here so they can be tested without a device and so the web
 * preview host navigates exactly like the app.
 *
 * `origin` records the tab the user was on before opening a stack destination,
 * so Back returns there even though the tab bar highlights Discover while
 * Marketplace is open (Marketplace lives inside Discover).
 */
export interface NavState {
  readonly tab: TabKey;
  readonly stack: readonly RouteId[];
  readonly origin: TabKey;
}

export const initialNavState: NavState = Object.freeze({
  tab: 'home',
  stack: [],
  origin: 'home',
});

/** The screen currently on top: the last stack entry, otherwise the active tab. */
export function activeRoute(state: NavState): RouteId {
  const top = state.stack[state.stack.length - 1];
  return top ?? state.tab;
}

/** True when Back has somewhere to go inside the app. */
export function canGoBack(state: NavState): boolean {
  return state.stack.length > 0 || state.tab !== 'home';
}

function stackChain(route: StackRouteId): readonly RouteId[] {
  return [...ancestorsOf(route), route];
}

/**
 * Navigate to a route. Tab destinations switch the tab and clear the stack;
 * stack destinations push themselves together with their parents, so
 * `fynx://discover/marketplace/seller-centre` always leaves Marketplace
 * underneath Seller Centre and Back can never land on a parentless screen.
 */
export function navigate(state: NavState, route: RouteId): NavState {
  if (route === 'notifications') {
    if (activeRoute(state) === 'notifications') return state;
    const origin = state.stack.length === 0 ? state.tab : state.origin;
    return { tab: state.tab, stack: [...state.stack, 'notifications'], origin };
  }
  if (isTabRoute(route)) {
    return { tab: route, stack: [], origin: route };
  }
  const origin = state.stack.length === 0 ? state.tab : state.origin;
  return { tab: tabAncestorOf(route), stack: stackChain(route), origin };
}

/**
 * Pop one level. Returns `null` when the app is at its root, which is the host's
 * signal to exit or hand control back to the platform rather than trapping the
 * user on a screen with no Back destination.
 */
export function goBack(state: NavState): NavState | null {
  if (state.stack.length > 1) {
    return { tab: state.tab, stack: state.stack.slice(0, -1), origin: state.origin };
  }
  if (state.stack.length === 1) {
    return { tab: state.origin, stack: [], origin: state.origin };
  }
  const fallback = backFallback(state.tab);
  if (fallback === null) {
    return null;
  }
  return { tab: isTabRoute(fallback) ? fallback : state.tab, stack: [], origin: state.origin };
}

/** Apply a deep link to the current state. Unrecognised links return `null`. */
export function navigateToDeepLink(state: NavState, url: string): NavState | null {
  const link = parseDeepLink(url);
  return link === null ? null : navigate(state, link.route);
}

/** Path for a route, used for `router.push` and for share links. */
export function hrefFor(route: RouteId): string {
  return paths[route];
}

/** Active tab for a URL path, used by the tab bar to reflect the real route. */
export function tabFromPath(path: string): TabKey | null {
  const link = parseDeepLink(`https://fynx.app${path.startsWith('/') ? path : `/${path}`}`);
  return link !== null && isTabRoute(link.route) ? link.route : null;
}

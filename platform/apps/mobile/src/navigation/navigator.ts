import {
  ancestorsOf,
  backFallback,
  isStackRoute,
  isTabRoute,
  parseDeepLink,
  paths,
  tabAncestorOf,
  type BaseRouteId,
  type RouteId,
  type StackRouteId,
  type StackTabKey,
} from './paths';

export const MAX_STACK_DEPTH = 6;
const MAX_TAB_HISTORY = 20;

export interface NavState {
  /** The stack tab underneath any modal overlay. */
  readonly tab: StackTabKey;
  /** Each stack tab retains its own navigation history while another tab is active. */
  readonly stacks: Readonly<Record<StackTabKey, readonly StackRouteId[]>>;
  /** Previously selected tabs, used by Back at a tab root. */
  readonly tabHistory: readonly StackTabKey[];
  /** Create is a sheet overlay; it never replaces the underlying tab route. */
  readonly overlay: 'create' | null;
  /** Re-selecting a root tab increments this signal for scroll-to-top consumers. */
  readonly scrollToTopVersion: number;
}

export const initialNavState: NavState = Object.freeze({
  tab: 'home',
  stacks: {
    home: [],
    discover: [],
    messages: [],
    me: [],
  },
  tabHistory: [],
  overlay: null,
  scrollToTopVersion: 0,
});

function currentStack(state: NavState): readonly StackRouteId[] {
  return state.stacks[state.tab];
}

/** The route underneath a modal overlay. */
export function underlyingRoute(state: NavState): BaseRouteId {
  const stack = currentStack(state);
  return stack[stack.length - 1] ?? state.tab;
}

/** The visible route, including the Create sheet when it is open. */
export function activeRoute(state: NavState): RouteId {
  return state.overlay ?? underlyingRoute(state);
}

export function canGoBack(state: NavState): boolean {
  return state.overlay !== null
    || currentStack(state).length > 0
    || state.tabHistory.length > 0
    || backFallback(state.tab) !== null;
}

function pushTabHistory(history: readonly StackTabKey[], tab: StackTabKey): readonly StackTabKey[] {
  return [...history, tab].slice(-MAX_TAB_HISTORY);
}

function stackChain(route: StackRouteId): readonly StackRouteId[] {
  const chain = [...ancestorsOf(route), route];
  if (chain.length > MAX_STACK_DEPTH) {
    throw new Error(`Navigation stack exceeds the approved depth of ${MAX_STACK_DEPTH}.`);
  }
  return chain;
}

/**
 * Navigate according to the Phase 1 route contract:
 * - Create opens a dismissible overlay over the current route.
 * - Each tab keeps its own stack when the user switches tabs.
 * - Marketplace is a child of Discover; Seller Centre is a child of Marketplace.
 * - Re-selecting a tab pops its stack to root; re-selecting at root emits a
 *   scroll-to-top version change.
 */
export function navigate(state: NavState, route: RouteId): NavState {
  if (route === 'create') {
    return state.overlay === 'create' ? state : { ...state, overlay: 'create' };
  }

  if (isTabRoute(route)) {
    if (route === state.tab) {
      const stack = state.stacks[route];
      if (stack.length > 0) {
        return {
          ...state,
          overlay: null,
          stacks: { ...state.stacks, [route]: [] },
        };
      }
      return {
        ...state,
        overlay: null,
        scrollToTopVersion: state.scrollToTopVersion + 1,
      };
    }

    return {
      ...state,
      tab: route,
      tabHistory: pushTabHistory(state.tabHistory, state.tab),
      overlay: null,
    };
  }

  if (isStackRoute(route)) {
    const ownerTab = tabAncestorOf(route);
    const existingStack = state.stacks[ownerTab];
    const nextStack = existingStack[existingStack.length - 1] === route
      ? existingStack
      : stackChain(route);

    return {
      ...state,
      tab: ownerTab,
      stacks: { ...state.stacks, [ownerTab]: nextStack },
      tabHistory: ownerTab === state.tab
        ? state.tabHistory
        : pushTabHistory(state.tabHistory, state.tab),
      overlay: null,
    };
  }

  return state;
}

/**
 * Back first dismisses Create, then pops the active tab's stack, then returns
 * through tab history. Only a root Home state hands control back to the host.
 */
export function goBack(state: NavState): NavState | null {
  if (state.overlay !== null) {
    return { ...state, overlay: null };
  }

  const stack = currentStack(state);
  if (stack.length > 0) {
    return {
      ...state,
      stacks: { ...state.stacks, [state.tab]: stack.slice(0, -1) },
    };
  }

  const previousTab = state.tabHistory[state.tabHistory.length - 1];
  if (previousTab !== undefined) {
    return {
      ...state,
      tab: previousTab,
      tabHistory: state.tabHistory.slice(0, -1),
      overlay: null,
    };
  }

  const fallback = backFallback(state.tab);
  if (fallback === null) return null;
  return isTabRoute(fallback) ? { ...state, tab: fallback, overlay: null } : null;
}

export function navigateToDeepLink(state: NavState, url: string): NavState | null {
  const link = parseDeepLink(url);
  return link === null ? null : navigate(state, link.route);
}

export function hrefFor(route: RouteId): string {
  return paths[route];
}

/** The owning tab for a URL, including nested Marketplace destinations. */
export function tabFromPath(path: string): StackTabKey | null {
  const link = parseDeepLink(`https://fynx.app${path.startsWith('/') ? path : `/${path}`}`);
  if (link === null || link.route === 'create') return null;
  return isTabRoute(link.route) ? link.route : tabAncestorOf(link.route);
}

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { StackTabKey } from '../src/navigation/paths';
import { AppShell } from '../src/App';
import {
  activeRoute,
  initialNavState,
  navigate,
  underlyingRoute,
  type NavState,
} from '../src/navigation/navigator';
import { MeScreen } from '../src/screens/MeScreen';

const noop = () => {
  /* intentional no-op for static rendering */
};

function renderState(state: NavState): string {
  return renderToStaticMarkup(
    <AppShell state={state} onSelectTab={noop} onNavigate={noop} onBack={noop} />,
  );
}

function renderTab(tab: StackTabKey): string {
  return renderState(navigate(initialNavState, tab));
}

function countOccurrences(haystack: string, needle: RegExp): number {
  return (haystack.match(needle) ?? []).length;
}

function selectedTabLabels(html: string): (string | undefined)[] {
  const tabTags = html.match(/<[^>]*role="tab"[^>]*>/g) ?? [];
  return tabTags
    .filter((tag) => tag.includes('aria-selected="true"'))
    .map((tag) => /aria-label="([^"]+)"/.exec(tag)?.[1]);
}

describe('five-action shell', () => {
  it('renders five actions in the approved order', () => {
    const html = renderTab('home');
    expect(countOccurrences(html, /role="tab"/g)).toBe(5);
    const labels = [...html.matchAll(/aria-label="(Home|Discover|Create|Messages|Me)"/g)].map(
      (match) => match[1],
    );
    expect(labels).toEqual(['Home', 'Discover', 'Create', 'Messages', 'Me']);
  });

  it('marks only the active tab as selected', () => {
    expect(selectedTabLabels(renderTab('discover'))).toEqual(['Discover']);
  });

  it('keeps Discover selected while Marketplace is open', () => {
    const html = renderState(navigate(initialNavState, 'marketplace'));
    expect(selectedTabLabels(html)).toEqual(['Discover']);
    expect(countOccurrences(html, /role="tab"/g)).toBe(5);
  });

  it('opens Create as a sheet over the current screen and selects the Create action', () => {
    const onMessages = navigate(initialNavState, 'messages');
    const state = navigate(onMessages, 'create');
    const html = renderState(state);
    expect(activeRoute(state)).toBe('create');
    expect(underlyingRoute(state)).toBe('messages');
    expect(html).toContain('No conversations yet');
    expect(html).toContain('Create Studio is not connected yet');
    expect(html).toContain('aria-label="Close Create sheet"');
    expect(html).toContain('aria-label="Dismiss Create sheet"');
    expect(selectedTabLabels(html)).toEqual(['Create']);
  });
});

describe('navigation destinations render their own screen', () => {
  it('opens Marketplace with a real Back control', () => {
    const html = renderState(navigate(initialNavState, 'marketplace'));
    expect(html).toContain('No listings yet');
    expect(html).toContain('aria-label="Back to Discover"');
    expect(html).toContain('Open Seller Centre');
  });

  it('nests Seller Centre inside Marketplace with Back pointing at Marketplace', () => {
    const html = renderState(navigate(initialNavState, 'sellerCentre'));
    expect(html).toContain('No seller account connected');
    expect(html).toContain('aria-label="Back to Marketplace"');
    expect(html).toContain('Inside Marketplace');
    expect(selectedTabLabels(html)).toEqual(['Discover']);
  });

  it('does not put Seller Centre in the tab bar or at the top of Discover', () => {
    const discover = renderTab('discover');
    expect(discover).toContain('Lives inside Marketplace');
    expect(discover).not.toContain('Open Seller Centre');
    const labels = [...discover.matchAll(/aria-label="(Home|Discover|Create|Messages|Me)"/g)].map(
      (match) => match[1],
    );
    expect(labels).not.toContain('Seller Centre');
  });
});

describe('screen content', () => {
  it('starts Home with an honest empty feed and a wired Marketplace entry point', () => {
    const html = renderTab('home');
    expect(html).toContain('Your feed starts here');
    expect(html).toContain('Open Marketplace');
    expect(html).toContain('Connect. Discover. Trade.');
  });

  it('keeps Marketplace prominent in Discover', () => {
    const html = renderTab('discover');
    expect(html).toContain('Marketplace');
    expect(html).toContain('Open Marketplace');
  });

  it('shows the gated Wallet instead of an action that would fail', () => {
    const html = renderTab('me');
    expect(html).toContain('Wallet');
    expect(html).toContain('Gated');
    expect(html).not.toContain('Add money');
  });

  it('states why an unconnected surface is empty', () => {
    expect(renderTab('messages')).toContain('No conversations yet');
    expect(renderState(navigate(initialNavState, 'create'))).toContain('Create Studio is not connected yet');
    expect(renderTab('discover')).toContain('Nothing to discover yet');
  });

  it('does not fabricate users, counts, prices or messages', () => {
    for (const tab of ['home', 'discover', 'messages', 'me'] as const) {
      const html = renderTab(tab);
      expect(html).not.toMatch(/\d+\s*(followers|following|likes|reviews)/i);
      expect(html).not.toContain('₦');
      expect(html).not.toMatch(/Lorem ipsum/i);
    }
    const create = renderState(navigate(initialNavState, 'create'));
    expect(create).not.toMatch(/\d+\s*(followers|following|likes|reviews)/i);
    expect(create).not.toContain('₦');
  });
});

describe('backend connection state', () => {
  it('renders the unchecked state honestly instead of implying a connection', () => {
    const html = renderToStaticMarkup(
      <MeScreen autoCheckHealth={false} apiBaseUrl="http://localhost:3000/api/v1" />,
    );
    expect(html).toContain('Not checked');
    expect(html).toContain('Check connection');
    expect(html).toContain('http://localhost:3000/api/v1/health');
  });
});

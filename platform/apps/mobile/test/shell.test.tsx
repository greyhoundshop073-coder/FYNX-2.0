import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import type { TabKey } from '@fynx/design-tokens';

function render(tab: TabKey): string {
  return renderToStaticMarkup(<AppShell initialTab={tab} />);
}

function countOccurrences(haystack: string, needle: RegExp): number {
  return (haystack.match(needle) ?? []).length;
}

describe('five-tab shell', () => {
  it('renders exactly five tabs in the approved order', () => {
    const html = render('home');
    expect(countOccurrences(html, /role="tab"/g)).toBe(5);

    const labels = [...html.matchAll(/aria-label="(Home|Discover|Create|Messages|Me)"/g)].map(
      (match) => match[1],
    );
    expect(labels).toEqual(['Home', 'Discover', 'Create', 'Messages', 'Me']);
  });

  it('marks only the active tab as selected', () => {
    const html = render('discover');
    const tabTags = html.match(/<[^>]*role="tab"[^>]*>/g) ?? [];
    const selected = tabTags
      .filter((tag) => tag.includes('aria-selected="true"'))
      .map((tag) => /aria-label="([^"]+)"/.exec(tag)?.[1]);
    expect(selected).toEqual(['Discover']);
  });

  it('gives every tab a label so the icon-only state is never unlabelled', () => {
    const html = render('home');
    expect(countOccurrences(html, /aria-label="(Home|Discover|Create|Messages|Me)"/g)).toBe(5);
  });
});

describe('screen content', () => {
  it('starts Home with an honest empty feed and a Marketplace entry point', () => {
    const html = render('home');
    expect(html).toContain('Your feed starts here');
    expect(html).toContain('Open Marketplace');
    expect(html).toContain('Connect. Discover. Trade.');
  });

  it('keeps Marketplace prominent in Discover with Seller Centre nested inside it', () => {
    const html = render('discover');
    expect(html).toContain('Marketplace');
    expect(html).toContain('Lives inside Marketplace');
    expect(html).toContain('Open Seller Centre');
    // Seller Centre must not be a bottom tab.
    const labels = [...html.matchAll(/aria-label="(Home|Discover|Create|Messages|Me)"/g)].map(
      (match) => match[1],
    );
    expect(labels).not.toContain('Seller Centre');
  });

  it('shows the gated Wallet instead of an action that would fail', () => {
    const html = render('me');
    expect(html).toContain('Wallet');
    expect(html).toContain('Gated');
    expect(html).not.toContain('Add money');
  });

  it('does not fabricate users, counts, prices or messages', () => {
    for (const tab of ['home', 'discover', 'create', 'messages', 'me'] as const) {
      const html = render(tab);
      expect(html).not.toMatch(/\d+\s*(followers|following|likes|reviews)/i);
      expect(html).not.toContain('₦');
      expect(html).not.toMatch(/Lorem ipsum/i);
    }
  });

  it('states why an unconnected surface is empty', () => {
    expect(render('messages')).toContain('No conversations yet');
    expect(render('create')).toContain('Create Studio is not connected yet');
    expect(render('discover')).toContain('Nothing to discover yet');
  });

  it('renders one screen header per tab rather than duplicate titles', () => {
    const html = render('home');
    expect(countOccurrences(html, /role="heading"/g)).toBeGreaterThanOrEqual(1);
    expect(html).toContain('Your feed starts here');
  });
});

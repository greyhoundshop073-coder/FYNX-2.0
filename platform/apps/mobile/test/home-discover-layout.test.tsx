import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../src/App';
import { initialNavState, navigate, type NavState } from '../src/navigation/navigator';

const noop = () => {
  /* intentional no-op for static rendering */
};

function renderState(state: NavState): string {
  return renderToStaticMarkup(
    <AppShell state={state} onSelectTab={noop} onNavigate={noop} onBack={noop} />,
  );
}

function offsetsInOrder(html: string, markers: readonly string[]): number[] {
  return markers.map((marker) => html.indexOf(marker));
}

function count(html: string, needle: string): number {
  return html.split(needle).length - 1;
}

describe('VIS-01 Home composition', () => {
  const html = renderState(navigate(initialNavState, 'home'));

  it('renders the approved sections top to bottom', () => {
    const offsets = offsetsInOrder(html, [
      'Search FYNX',
      'Stories',
      'AI Assistant',
      'Shortcuts',
      'Featured Local Businesses',
      'Your feed starts here',
      'Handpicked Marketplace products',
    ]);
    expect(offsets.every((offset) => offset >= 0)).toBe(true);
    for (let i = 1; i < offsets.length; i += 1) {
      expect(offsets[i]).toBeGreaterThan(offsets[i - 1] ?? -1);
    }
  });

  it('offers exactly one search field and one Marketplace control', () => {
    expect(count(html, 'aria-label="Search FYNX"')).toBe(1);
    expect(count(html, 'aria-label="Open Marketplace"')).toBe(1);
  });

  it('keeps every empty or gated section honest', () => {
    expect(html).toContain('No stories yet');
    expect(html).toContain('AI Assistant is not connected yet');
    expect(html).toContain('Your feed starts here');
    expect(html).toContain('No products to show yet');
  });
});

describe('VIS-02 Discover composition', () => {
  const html = renderState(navigate(initialNavState, 'discover'));

  it('renders the approved sections top to bottom with Marketplace first', () => {
    const offsets = offsetsInOrder(html, [
      'Search FYNX',
      'Open Marketplace',
      'Trending topics',
      'Reels and Live',
      'Creators and people',
      'Nearby businesses',
      'Curated collections',
      'Ask AI',
    ]);
    expect(offsets.every((offset) => offset >= 0)).toBe(true);
    for (let i = 1; i < offsets.length; i += 1) {
      expect(offsets[i]).toBeGreaterThan(offsets[i - 1] ?? -1);
    }
  });

  it('offers exactly one search field and never duplicates the Marketplace control', () => {
    expect(count(html, 'aria-label="Search FYNX"')).toBe(1);
    expect(count(html, 'aria-label="Open Marketplace"')).toBe(1);
    expect(html).not.toContain('aria-label="Open Seller Centre"');
  });

  it('keeps video and AI discovery gated instead of drawing placeholder tiles', () => {
    expect(html).toContain('Video discovery is not connected yet');
    expect(html).toContain('AI Assistant is not connected yet');
    expect(html).toContain('Nothing to discover yet');
  });
});

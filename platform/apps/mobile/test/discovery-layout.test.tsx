import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { DiscoverScreen } from '../src/screens/DiscoverScreen';
import { HomeScreen } from '../src/screens/HomeScreen';

const noop = () => undefined;

function visibleText(markup: string): string {
  return markup.replace(/<[^>]*>/gu, ' ').replace(/&amp;/gu, '&').replace(/&lt;/gu, '<').replace(/&gt;/gu, '>');
}

function render(node: ReactNode): string {
  return renderToStaticMarkup(
    <ThemeProvider mode="light">
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 48, right: 0, bottom: 34, left: 0 } }}>
        {node}
      </SafeAreaProvider>
    </ThemeProvider>,
  );
}

describe('VIS-01 Home layout', () => {
  it('keeps Home focused on the social experience and exposes the feed selector', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} />);
    expect(html).toContain('aria-label="Search is not available yet"');
    expect(html).not.toContain('aria-label="Home search"');
    const order = [
      'FYNX 2.0',
      'For You',
      'Following',
      'Stories',
      'FYNX AI Assistant',
      'No posts in your For You feed yet',
    ];
    let previous = -1;
    for (const title of order) {
      const index = html.indexOf(title);
      expect(index, 'missing Home element: ' + title).toBeGreaterThan(previous);
      previous = index;
    }
    expect(html).toContain('aria-label="Choose your Home feed"');
    expect(html).toContain('aria-label="For You feed"');
    expect(html).toContain('aria-label="Following feed"');
    expect(html).toContain('aria-label="Notifications"');
    expect(html).toContain('aria-label="Create your story"');
    expect(html).toContain('Ask AI');
    expect(html).not.toContain('Featured Local Businesses');
    expect(html).not.toContain('Marketplace · Handpicked for You');
    expect(html).not.toContain('Tech &amp; Gadgets');
    expect(html).not.toContain('CategoryChip');
    expect(html).not.toContain('Quick Add');
  });

  it('does not invent creators, products, engagement or ratings to fill the Home feed', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} />);
    const text = visibleText(html);
    expect(text).not.toMatch(/\\b\\d+(?:\\.\\d+)?(?:\\s*k|\\s+(?:likes|reviews|views|followers))\\b/i);
    expect(html).not.toContain('₦');
    expect(html).not.toContain('Top rated');
  });
});

describe('VIS-02 Discover layout', () => {
  it('renders the approved section order with Marketplace as an in-Discover destination', () => {
    const html = render(<DiscoverScreen onOpenMarketplace={noop} onOpenNotifications={noop} />);
    const order = [
      'FYNX 2.0',
      'Marketplace',
      'Trending Topics',
      'Trending Reels &amp; Live',
      'Nearby Businesses &amp; Shops',
      'Curated Collections &amp; Picks',
    ];
    let previous = -1;
    for (const title of order) {
      const index = html.indexOf(title);
      expect(index, 'missing section: ' + title).toBeGreaterThan(previous);
      previous = index;
    }
    expect(html).toContain('aria-label="Notifications"');
    expect(html).toContain('aria-label="Discover search"');
    expect(html).toContain('aria-label="Marketplace"');
    expect(html).toContain('No public reels or live sessions yet');
  });
});

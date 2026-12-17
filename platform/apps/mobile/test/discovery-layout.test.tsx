import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { DiscoverScreen } from '../src/screens/DiscoverScreen';
import { HomeScreen } from '../src/screens/HomeScreen';
import { MessagesScreen } from '../src/screens/MessagesScreen';
import { homeScreenStyles } from '../src/screens/HomeScreen';
import { discoveryFrameStyles } from '../src/components/DiscoveryFrame';
import { assistantEntryStyles } from '../src/components/AssistantEntry';
import { tabBarStyles } from '../src/components/TabBar';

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
  it('keeps the approved section order and real Marketplace/Create/notification entry points', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} />);
    const order = [
      'FYNX 2.0',
      'For You',
      'Following',
      'Stories',
      'FYNX AI Assistant',
      'No posts in your For You feed yet',
    ];
    expect(html).toContain('aria-label="Search is not available yet"');
    let previous = -1;
    for (const title of order) {
      const index = html.indexOf(title);
      expect(index, 'missing section: ' + title).toBeGreaterThan(previous);
      previous = index;
    }
    expect(html).toContain('aria-label="Notifications"');
    expect(html).toContain('aria-label="Create your story"');
    expect(html).toContain('Ask AI');
    expect(html).toContain('No posts in your For You feed yet');
    expect(html).not.toContain('Featured Local Businesses');
    expect(html).not.toContain('Marketplace · Handpicked for You');
    expect(html).not.toContain('Fashion');
    expect(html).not.toContain('From the FYNX community');
    expect(html).not.toContain('Your feed starts here');
    expect(html).not.toContain('Explore');
  });

  it('does not invent creators, products, engagement or ratings to fill the reference layout', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} />);
    const text = visibleText(html);
    expect(text).not.toMatch(/\b\d+(?:\.\d+)?(?:\s*k|\s+(?:likes|reviews|views|followers))\b/i);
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

describe('compact interactive controls', () => {
  it('keeps Home feed controls and the AI action visually compact', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} />);
    expect(homeScreenStyles.feedOption.minHeight).toBe(30);
    expect(homeScreenStyles.feedOptionTouch.minHeight).toBe(44);
    expect(assistantEntryStyles.container.minHeight).toBe(60);
    expect(assistantEntryStyles.action.minHeight).toBe(28);
    expect(assistantEntryStyles.actionTouch.minHeight).toBe(44);
    expect(html).toContain('Ask AI');
  });

  it('keeps Discover category pills compact within accessible touch targets', () => {
    const html = render(<DiscoverScreen onOpenMarketplace={noop} onOpenNotifications={noop} />);
    expect(discoveryFrameStyles.chip.minHeight).toBe(28);
    expect(discoveryFrameStyles.chipTouchTarget.minHeight).toBe(44);
  });

  it('uses the same compact category controls and assistant strip in Messages', () => {
    const html = render(<MessagesScreen />);
    expect(html).toContain('Chats');
    expect(html).toContain('Communities');
    expect(html).toContain('Need help finding a product or seller?');
    expect(html).toContain('Compose message is not available yet');
    expect(html).toContain('Search messages and people');
    expect(html).not.toContain('Not available yet');
    expect(discoveryFrameStyles.chip.minHeight).toBe(28);
    expect(discoveryFrameStyles.chipTouchTarget.minHeight).toBe(44);
    expect(assistantEntryStyles.container.minHeight).toBe(60);
  });

  it('uses distinct recognizable line-art geometry for the five tab icons', () => {
    expect(tabBarStyles.houseBody.width).toBe(14);
    expect(tabBarStyles.compass.borderRadius).toBe(999);
    expect(tabBarStyles.messageBubble.borderRadius).toBe(5);
    expect(tabBarStyles.personHead.width).toBe(7);
  });
});

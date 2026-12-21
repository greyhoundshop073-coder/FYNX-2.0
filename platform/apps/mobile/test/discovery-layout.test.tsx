import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { DiscoverScreen, discoverCardGeometry } from '../src/screens/DiscoverScreen';
import { HomeScreen } from '../src/screens/HomeScreen';
import { MessagesScreen } from '../src/screens/MessagesScreen';
import { homeScreenStyles } from '../src/screens/HomeScreen';
import { CategoryChip, discoveryFrameStyles } from '../src/components/DiscoveryFrame';
import { assistantEntryStyles } from '../src/components/AssistantEntry';
import { tabBarStyles } from '../src/components/TabBar';

const noop = () => undefined;
function visibleText(markup: string): string {
  return markup.replace(/<[^>]*>/gu, ' ').replace(/&amp;/gu, '&').replace(/&lt;/gu, '<').replace(/&gt;/gu, '>');
}
function render(node: ReactNode): string {
  return renderToStaticMarkup(<ThemeProvider mode="light"><SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 48, right: 0, bottom: 34, left: 0 } }}>{node}</SafeAreaProvider></ThemeProvider>);
}

describe('VIS-01 Home layout', () => {
  it('keeps the approved section order and real Marketplace/Create/notification entry points', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} onOpenMarketplace={noop} />);
    const order = ['FYNX 2.0', 'For You', 'Following', 'Stories', 'FYNX AI Assistant', 'Social feed', 'Feed available in the FYNX mobile app'];
    expect(html).toContain('aria-label="Search is not available yet"');
    let previous = -1;
    for (const title of order) { const index = html.indexOf(title); expect(index, 'missing section: ' + title).toBeGreaterThan(previous); previous = index; }
    expect(html).toContain('aria-label="Notifications"');
    expect(html).toContain('aria-label="Create your story"');
    expect(html).toContain('Ask AI');
    expect(html).toContain('Social feed');
    expect(html).toContain('Feed available in the FYNX mobile app');
    expect(html).not.toContain('Marketplace picks');
    expect(html).not.toContain('Quick shortcuts');
    expect(html).not.toContain('Featured Local Businesses');
    expect(html).not.toContain('Fashion');
    expect(html).not.toContain('From the FYNX community');
    expect(html).not.toContain('Your feed starts here');
  });
  it('does not invent creators, products, engagement or ratings to fill the reference layout', () => {
    const html = render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} onOpenMarketplace={noop} />);
    const text = visibleText(html);
    expect(text).not.toMatch(/\b\d+(?:\.\d+)?(?:\s*k|\s+(?:likes|reviews|views|followers))\b/i);
    expect(html).not.toContain('₦');
    expect(html).not.toContain('Top rated');
  });
});

describe('VIS-02 Discover measured card geometry', () => {
  it('keeps the approved section order and Marketplace entry point', () => {
    const html = render(<DiscoverScreen onOpenMarketplace={noop} onOpenNotifications={noop} />);
    const order = ['FYNX 2.0', 'Marketplace', 'Trending Topics', 'Trending Reels &amp; Live', 'Verified Businesses &amp; Shops', 'Latest Marketplace Listings'];
    let previous = -1;
    for (const title of order) { const index = html.indexOf(title); expect(index, 'missing section: ' + title).toBeGreaterThan(previous); previous = index; }
    expect(html).toContain('aria-label="Notifications"');
    expect(html).toContain('aria-label="Discover search"');
    expect(html).toContain('aria-label="Marketplace"');
    expect(html).toContain('Search products and shops');
    expect(html).toContain('aria-label="Submit Discover search"');
    for (const category of ['Fashion', 'Beauty', 'Tech', 'Home &amp; Art', 'Food &amp; Dining']) {
      expect(html).toContain('aria-label="' + category + '"');
    }
  });
  it('locks the measured source proportions into reusable geometry tokens', () => {
    expect(discoverCardGeometry.reelWidthRatio).toBeCloseTo(0.766, 3);
    expect(discoverCardGeometry.shopImageRatio).toBe(1.9);
    expect(discoverCardGeometry.shopCardWidthRatio).toBe(0.455);
    expect(discoverCardGeometry.productImageRatio).toBe(1.88);
    expect(discoverCardGeometry.productColumns).toBe(2);
  });
  it('uses honest empty slots without inventing sellers, prices, reviews or engagement', () => {
    const html = render(<DiscoverScreen onOpenMarketplace={noop} onOpenNotifications={noop} />);
    expect(html).toContain('No public videos yet');
    expect(html).toContain('No live sessions yet');
    expect(html).toContain('Sign in to browse verified shops');
    expect(html).toContain('Sign in to browse product listings');
    expect(html).not.toContain('Visit Shop');
    expect(html).not.toContain('₦');
    expect(html).not.toMatch(/\b\d+\s*(?:reviews|views|followers)\b/i);
  });
});

describe('compact interactive controls', () => {
  it('keeps Home feed controls and the AI action visually compact', () => {
    render(<HomeScreen onOpenNotifications={noop} onOpenCreate={noop} onOpenDiscover={noop} onOpenMarketplace={noop} />);
    expect(homeScreenStyles.feedOption.minHeight).toBe(30);
    expect(homeScreenStyles.feedOptionTouch.minHeight).toBe(48);
    expect(assistantEntryStyles.container.minHeight).toBe(60);
    expect(assistantEntryStyles.action.minHeight).toBe(28);
    expect(assistantEntryStyles.actionTouch.minHeight).toBe(48);
  });
  it('keeps Discover category pills compact and marks unavailable filters disabled', () => {
    render(<DiscoverScreen onOpenMarketplace={noop} onOpenNotifications={noop} />);
    const staticChip = render(<CategoryChip label="Fashion" />);
    expect(discoveryFrameStyles.chip.minHeight).toBe(28);
    expect(discoveryFrameStyles.chipTouchTarget.minHeight).toBe(48);
    expect(discoveryFrameStyles.chipUnavailable.opacity).toBeLessThan(1);
    expect(staticChip).toContain('aria-label="Fashion, filter unavailable"');
  });
  it('uses the same compact category controls and assistant strip in Messages', () => {
    const html = render(<MessagesScreen />);
    expect(html).toContain('Chats');
    expect(html).toContain('Communities');
    expect(html).toContain('Need help finding a product or seller?');
    expect(html).toContain('Compose new message');
    expect(html).toContain('Search conversations');
    expect(discoveryFrameStyles.chip.minHeight).toBe(28);
    expect(discoveryFrameStyles.chipTouchTarget.minHeight).toBe(48);
    expect(assistantEntryStyles.container.minHeight).toBe(60);
  });
  it('uses distinct recognizable line-art geometry for the five tab icons', () => {
    expect(tabBarStyles.houseBody.width).toBe(14);
    expect(tabBarStyles.compass.borderRadius).toBe(999);
    expect(tabBarStyles.messageBubble.borderRadius).toBe(5);
    expect(tabBarStyles.personHead.width).toBe(7);
  });
});

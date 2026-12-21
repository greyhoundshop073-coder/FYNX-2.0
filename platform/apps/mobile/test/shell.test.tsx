import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { space } from '@fynx/design-tokens';
import type { TabKey } from '@fynx/design-tokens';
import { AppShell } from '../src/App';
import { initialNavState, navigate, type NavState } from '../src/navigation/navigator';
import { MeScreen } from '../src/screens/MeScreen';
import { NotificationsScreen } from '../src/screens/NotificationsScreen';

const noop = () => {
  /* intentional no-op for static rendering */
};

function renderState(state: NavState): string {
  return renderToStaticMarkup(
    <AppShell state={state} onSelectTab={noop} onNavigate={noop} onBack={noop} />,
  );
}

function renderTab(tab: TabKey): string {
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

describe('five-tab shell', () => {
  it('renders exactly five tabs in the approved order', () => {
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

  it('shows a notification preferences link from the notification centre', () => {
    const html = renderToStaticMarkup(
      <NotificationsScreen onBack={noop} onOpenAccount={noop} apiBaseUrl="http://localhost:3000/api/v1" />,
    );
    expect(html).toContain('Notification preferences');
    expect(html).toContain('Notifications');
  });

  it('keeps Discover selected while Marketplace is open, because Marketplace is not a tab', () => {
    const html = renderState(navigate(initialNavState, 'marketplace'));
    expect(selectedTabLabels(html)).toEqual(['Discover']);
    expect(countOccurrences(html, /role="tab"/g)).toBe(5);
  });
});

describe('navigation destinations render their own screen', () => {
  it('opens Marketplace from the shell state with a real Back control', () => {
    const html = renderState(navigate(initialNavState, 'marketplace'));
    expect(html).toContain('Search Marketplace');
    expect(html).toContain('aria-label="Back to Discover"');
    expect(html).toContain('Open Seller Centre');
  });

  it('renders ME-021 notification preferences as a Me subroute, not a sixth tab', () => {
    const html = renderState(navigate(navigate(initialNavState, 'me'), 'notificationPreferences'));
    expect(html).toContain('Manage your notification preferences');
    expect(html).toContain('Loading preferences');
    expect(html).toContain('aria-label="Back to previous screen"');
    expect(selectedTabLabels(html)).toEqual(['Me']);
    expect(countOccurrences(html, /role="tab"/g)).toBe(5);
  });

  it('nests Seller Centre inside Marketplace with Back pointing at Marketplace', () => {
    const html = renderState(navigate(initialNavState, 'sellerCentre'));
    expect(html).toContain('Open the installed FYNX app');
    expect(html).toContain('aria-label="Back to Marketplace"');
    expect(html).toContain('Manage your shop inside Marketplace');
    expect(selectedTabLabels(html)).toEqual(['Discover']);
  });

  it('does not put Seller Centre in the tab bar or at the top of Discover', () => {
    const discover = renderTab('discover');
    expect(discover).not.toContain('Seller Centre');
    expect(discover).not.toContain('Open Seller Centre');
    const labels = [...discover.matchAll(/aria-label="(Home|Discover|Create|Messages|Me)"/g)].map(
      (match) => match[1],
    );
    expect(labels).not.toContain('Seller Centre');
  });
});

describe('native safe-area layout', () => {
  it('places the shared screen header below the device top inset', () => {
    const insets = { top: 48, right: 0, bottom: 34, left: 0 };
    const html = renderToStaticMarkup(
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets }}>
        <MeScreen autoCheckHealth={false} apiBaseUrl="http://localhost:3000/api/v1" />
      </SafeAreaProvider>,
    );
    expect(html).toContain(`padding-top:${insets.top + space.sm}px`);
  });
});

describe('screen content', () => {
  it('renders Home as the approved social-first feed without duplicated discovery modules', () => {
    const html = renderTab('home');
    expect(html).toContain('For You');
    expect(html).toContain('Following');
    expect(html).toContain('Stories');
    expect(html).toContain('Marketplace');
    expect(html).toContain('Browse Marketplace');
    expect(html).toContain('FYNX AI Assistant');
    expect(html).toContain('aria-label="Search is not available yet"');
    expect(html).toContain('aria-label="Notifications"');
    expect(html).not.toContain('Quick shortcuts');
    expect(html).not.toContain('Featured Local Businesses');
    expect(html).not.toContain('Marketplace picks');
    expect(html).not.toContain('Featured Local Businesses');
    expect(html).toContain('Feed available in the FYNX mobile app');
    expect(html).not.toContain('Fashion');
  });

  it('keeps Marketplace prominent and actionable inside Discover', () => {
    const html = renderTab('discover');
    expect(html).toContain('Marketplace');
    expect(html).toContain('aria-label="Marketplace"');
    expect(html).toContain('Trending Topics');
    expect(html).toContain('Trending Reels &amp; Live');
    expect(html).toContain('Verified Businesses &amp; Shops');
    expect(html).toContain('Latest Marketplace Listings');
  });

  it('provides a Me entry point to notification preferences', () => {
    const html = renderTab('me');
    expect(html).toContain('Notification preferences');
    expect(html).toContain('Manage preferences');
  });

  it('provides a real Me entry point to the notification centre', () => {
    const html = renderToStaticMarkup(
      <MeScreen autoCheckHealth={false} apiBaseUrl="http://localhost:3000/api/v1" />,
    );
    expect(html).toContain('Notifications');
    expect(html).toContain('Open Notifications');
  });

  it('shows the gated Wallet instead of an action that would fail', () => {
    const html = renderTab('me');
    expect(html).toContain('Wallet');
    expect(html).toContain('Gated');
    expect(html).not.toContain('Add money');
  });

  it('renders a truthful initial Messages loading state while inbox data is fetched', () => {
    expect(renderTab('messages')).toContain('Loading your inbox');
    expect(renderTab('create')).toContain('Choose a creation mode');
    expect(renderTab('discover')).toContain('No public trending topics yet');
  });

  it('renders Create Studio mode choices with honest gated and empty states', () => {
    const html = renderTab('create');
    expect(html).toContain('Choose a creation mode');
    expect(html).toContain('Post');
    expect(html).toContain('Photo and video');
    expect(html).toContain('Story');
    expect(html).toContain('Drafts');
    expect(html).toContain('Provider-gated');
    expect(html).toContain('Safety-gated');
    expect(html).toContain('Create Studio requires the installed app');
  });

  it('renders the connected Messages inbox controls without inventing active contacts', () => {
    const html = renderTab('messages');
    for (const label of ['Chats', 'Groups', 'Communities', 'Orders', 'All', 'Unread', 'Archived', 'FYNX AI Shopping Assistant']) {
      expect(html).toContain(label);
    }
    expect(html).toContain('Search conversations');
    expect(html).toContain('aria-label="Search conversations"');
    expect(html).toContain('Compose new message');
    expect(html).not.toContain('Compose message is not available yet');
    expect(html).not.toContain('Active contacts');
  });

  it('renders Marketplace browse structure and Seller Centre entry without sample listings', () => {
    const html = renderState(navigate(initialNavState, 'marketplace'));
    for (const label of ['Categories', 'All', 'Fashion', 'Beauty', 'Tech', 'Home &amp; Art', 'Food &amp; Dining', 'Seller Centre']) {
      expect(html).toContain(label);
    }
    expect(html).toContain('Search Marketplace');
    expect(html).toContain('Open the installed FYNX app');
    expect(html).not.toContain('Featured and nearby shops');
    expect(html).not.toContain('No verified shops yet');
    expect(html).not.toContain('No listings yet');
    expect(html).not.toContain('₦');
  });

  it('gates Seller Centre in the browser preview without fabricating seller operations', () => {
    const html = renderState(navigate(initialNavState, 'sellerCentre'));
    expect(html).toContain('Seller Centre');
    expect(html).toContain('Open the installed FYNX app');
    expect(html).not.toContain('Sales overview');
    expect(html).not.toContain('Manage Orders');
    expect(html).not.toContain('Payouts');
    expect(html).not.toContain('₦');
  });

  it('does not fabricate users, counts, prices or messages', () => {
    for (const tab of ['home', 'discover', 'create', 'messages', 'me'] as const) {
      const html = renderTab(tab);
      expect(html).not.toMatch(/\d+\s*(followers|following|likes|reviews)/i);
      expect(html).not.toContain('₦');
      expect(html).not.toMatch(/Lorem ipsum/i);
    }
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

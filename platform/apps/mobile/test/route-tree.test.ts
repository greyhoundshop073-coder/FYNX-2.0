import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tabs } from '@fynx/design-tokens';
import { goBack, initialNavState, navigate, type NavState } from '../src/navigation/navigator';
import { activeRoute } from '../src/navigation/navigator';

/**
 * These assertions read the real Expo Router tree on disk and the real Expo
 * config, so they fail if a route is moved, a tab is added or Seller Centre
 * escapes Marketplace. They are structural runtime checks of the shipped tree,
 * not a substitute for a device build.
 */
const appRoot = join(__dirname, '..', 'app');

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return listFiles(full);
    return [relative(appRoot, full).replaceAll('\\', '/')];
  });
}

const routeFiles = listFiles(appRoot).filter((file) => file.endsWith('.tsx'));
const tabFiles = routeFiles
  .filter((file) => file.startsWith('(tabs)/'))
  .map((file) => file.replace('(tabs)/', '').replace('.tsx', ''));

const appConfig = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8')) as {
  expo?: {
    scheme?: string;
    plugins?: unknown[];
    android?: { package?: string };
    ios?: { bundleIdentifier?: string };
  };
};

describe('the shipped Expo Router tree', () => {
  it('contains exactly the five approved tabs and no sixth tab', () => {
    const tabsOnDisk = tabFiles.filter((name) => name !== '_layout').sort();
    expect(tabsOnDisk).toEqual(['create', 'discover', 'home', 'me', 'messages']);
    // The approved order comes from the shared token package, not from the tree.
    expect([...tabs]).toEqual(['home', 'discover', 'create', 'messages', 'me']);
  });

  it('keeps Marketplace out of the tab bar and inside Discover', () => {
    expect(tabFiles).not.toContain('marketplace');
    expect(tabFiles).not.toContain('marketplace/index');
    expect(existsSync(join(appRoot, 'discover', 'marketplace', 'index.tsx'))).toBe(true);
    expect(routeFiles.some((file) => /^marketplace/.test(file))).toBe(false);
  });

  it('keeps Notification preferences as the approved Me settings subroute', () => {
    expect(existsSync(join(appRoot, 'me', 'settings', 'notifications', 'index.tsx'))).toBe(true);
    expect(tabFiles).not.toContain('notificationPreferences');
  });

  it('keeps Seller Centre nested inside Marketplace', () => {
    expect(
      existsSync(join(appRoot, 'discover', 'marketplace', 'seller-centre', 'index.tsx')),
    ).toBe(true);
    expect(routeFiles.some((file) => /^seller-centre/u.test(file))).toBe(false);
    expect(tabFiles).not.toContain('seller-centre');
  });

  it('has a single root layout that mounts a Stack, with the tab group nested inside it', () => {
    const rootLayout = readFileSync(join(appRoot, '_layout.tsx'), 'utf8');
    expect(rootLayout).toMatch(/from 'expo-router'/u);
    expect(rootLayout).toMatch(/<Stack/u);
    // The (tabs) group is discovered by Expo Router, so the layout must not
    // hard-code it; the group's own layout is what defines the five tabs.
    expect(rootLayout).not.toMatch(/<Tabs/u);
    expect(existsSync(join(appRoot, '(tabs)', '_layout.tsx'))).toBe(true);
  });

  it('mounts the tab bar from the shared token order rather than a hard-coded list', () => {
    const tabsLayout = readFileSync(join(appRoot, '(tabs)', '_layout.tsx'), 'utf8');
    expect(tabsLayout).toMatch(/tabs\.map/u);
    expect(tabsLayout).toMatch(/from '@fynx\/design-tokens'/u);
  });
});

describe('the shipped Expo config', () => {
  it('reserves the fynx scheme used by the deep links', () => {
    expect(appConfig.expo?.scheme).toBe('fynx');
  });

  it('declares the native application identifiers the build needs', () => {
    expect(appConfig.expo?.android?.package).toBe('com.fynx.app');
    expect(appConfig.expo?.ios?.bundleIdentifier).toBe('com.fynx.app');
  });

  it('enables the expo-router plugin and ships without the development client', () => {
    const plugins = (appConfig.expo?.plugins ?? []).map((plugin) =>
      Array.isArray(plugin) ? plugin[0] : plugin,
    );
    expect(plugins).toContain('expo-router');

    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      scripts?: Record<string, string>;
    };

    // A development client makes an installed APK open the Expo launcher and
    // wait for Metro/QR instead of starting FYNX, so it must not be linked in.
    expect(pkg.dependencies?.['expo-dev-client']).toBeUndefined();

    for (const [name, command] of Object.entries(pkg.scripts ?? {})) {
      expect(command, `script "${name}" still targets the development client`).not.toContain(
        '--dev-client',
      );
    }
  });

  it('declares a preview profile that builds a standalone APK', () => {
    const eas = JSON.parse(readFileSync(join(__dirname, '..', 'eas.json'), 'utf8')) as {
      build?: Record<
        string,
        { developmentClient?: boolean; distribution?: string; android?: { buildType?: string } }
      >;
    };

    // The preview/internal-testing artifact must never use the dev client.
    const preview = eas.build?.preview;
    expect(preview).toBeDefined();
    expect(preview?.developmentClient ?? false).toBe(false);
    expect(preview?.android?.buildType).toBe('apk');
    expect(preview?.distribution).toBe('internal');

    expect(eas.build?.production?.developmentClient ?? false).toBe(false);
    expect(eas.build?.development?.developmentClient).toBe(true);
  });
});

describe('back behaviour from Marketplace for every entry point', () => {
  it.each([...tabs])('returns to the %s tab when Back leaves Marketplace', (tab) => {
    const onTab = navigate(initialNavState, tab);
    const onMarketplace = navigate(onTab, 'marketplace');
    expect(onMarketplace.tab).toBe('discover');

    const back = goBack(onMarketplace);
    expect(back).not.toBeNull();
    expect((back as NavState).tab).toBe(tab);
    expect(activeRoute(back as NavState)).toBe(tab);
  });

  it('unwinds Seller Centre to Marketplace and then to the originating tab', () => {
    const fromMessages = navigate(navigate(initialNavState, 'messages'), 'sellerCentre');
    const toMarketplace = goBack(fromMessages);
    expect(activeRoute(toMarketplace as NavState)).toBe('marketplace');

    const toTab = goBack(toMarketplace as NavState);
    expect((toTab as NavState).tab).toBe('messages');
  });
});

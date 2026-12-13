import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tabs } from '@fynx/design-tokens';
import { activeRoute, goBack, initialNavState, navigate } from '../src/navigation/navigator';

const appRoot = join(__dirname, '..', 'app');

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return listFiles(full);
    return [relative(appRoot, full).split(sep).join('/')];
  });
}

const routeFiles = listFiles(appRoot).filter((file) => file.endsWith('.tsx'));
const stackTabRoots = [
  ['home', '(tabs)/home.tsx'],
  ['discover', '(tabs)/discover/index.tsx'],
  ['messages', '(tabs)/messages.tsx'],
  ['me', '(tabs)/me.tsx'],
] as const;

const appConfig = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8')) as {
  expo?: {
    scheme?: string;
    plugins?: unknown[];
    android?: { package?: string };
    ios?: { bundleIdentifier?: string };
  };
};

describe('the shipped Expo Router tree', () => {
  it('has four stack tabs plus the Create modal action, in the approved five-action order', () => {
    const tabsOnDisk = stackTabRoots
      .filter(([, file]) => routeFiles.includes(file))
      .map(([name]) => name);
    expect(tabsOnDisk).toEqual(['home', 'discover', 'messages', 'me']);
    expect(existsSync(join(appRoot, '(tabs)', 'create.tsx'))).toBe(false);
    expect(existsSync(join(appRoot, 'create.tsx'))).toBe(true);
    expect([...tabs]).toEqual(['home', 'discover', 'create', 'messages', 'me']);
  });

  it('RT-010 keeps Marketplace inside the Discover tab stack', () => {
    const discoverRoot = join(appRoot, '(tabs)', 'discover');
    expect(existsSync(join(discoverRoot, '_layout.tsx'))).toBe(true);
    expect(existsSync(join(discoverRoot, 'index.tsx'))).toBe(true);
    expect(existsSync(join(discoverRoot, 'marketplace', 'index.tsx'))).toBe(true);
    expect(existsSync(join(appRoot, 'discover'))).toBe(false);
    expect(routeFiles.some((file) => file.startsWith('discover/'))).toBe(false);
  });

  it('keeps Seller Centre nested inside Marketplace, not in a root or tab route', () => {
    expect(
      existsSync(join(appRoot, '(tabs)', 'discover', 'marketplace', 'seller-centre', 'index.tsx')),
    ).toBe(true);
    expect(routeFiles.some((file) => file.startsWith('seller-centre/'))).toBe(false);
  });

  it('presents Create as a transparent modal sheet above the tab navigator', () => {
    const rootLayout = readFileSync(join(appRoot, '_layout.tsx'), 'utf8');
    expect(rootLayout).toContain('Stack.Screen name="(tabs)"');
    expect(rootLayout).toContain('name="create"');
    expect(rootLayout).toContain('name="notifications"');
    expect(rootLayout).toContain("presentation: 'transparentModal'");
    const createRoute = readFileSync(join(appRoot, 'create.tsx'), 'utf8');
    expect(createRoute).toContain('CreateSheet');
  });

  it('mounts the tab bar from shared five-action tokens while routing only four stack tabs', () => {
    const tabsLayout = readFileSync(join(appRoot, '(tabs)', '_layout.tsx'), 'utf8');
    expect(tabsLayout).toContain('tabs.filter');
    expect(tabsLayout).toContain("tab !== 'create'");
    expect(tabsLayout).toContain('tabFromPath(pathname)');
    expect(tabsLayout).toContain("from '@fynx/design-tokens'");
  });
});

describe('the shipped Expo config', () => {
  it('reserves the fynx scheme used by deep links', () => {
    expect(appConfig.expo?.scheme).toBe('fynx');
  });

  it('declares native application identifiers', () => {
    expect(appConfig.expo?.android?.package).toBe('com.fynx.app');
    expect(appConfig.expo?.ios?.bundleIdentifier).toBe('com.fynx.app');
  });

  it('enables expo-router and ships without the development client', () => {
    const plugins = (appConfig.expo?.plugins ?? []).map((plugin) =>
      Array.isArray(plugin) ? plugin[0] : plugin,
    );
    expect(plugins).toContain('expo-router');

    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      scripts?: Record<string, string>;
    };
    expect(pkg.dependencies?.['expo-dev-client']).toBeUndefined();
    for (const [name, command] of Object.entries(pkg.scripts ?? {})) {
      expect(command, `script "${name}" still targets the development client`).not.toContain('--dev-client');
    }
  });

  it('declares a standalone internal APK preview profile', () => {
    const eas = JSON.parse(readFileSync(join(__dirname, '..', 'eas.json'), 'utf8')) as {
      build?: Record<string, { developmentClient?: boolean; distribution?: string; android?: { buildType?: string } }>;
    };
    const preview = eas.build?.preview;
    expect(preview).toBeDefined();
    expect(preview?.developmentClient ?? false).toBe(false);
    expect(preview?.android?.buildType).toBe('apk');
    expect(preview?.distribution).toBe('internal');
    expect(eas.build?.production?.developmentClient ?? false).toBe(false);
    expect(eas.build?.development?.developmentClient).toBe(true);
  });
});

describe('navigation acceptance cases executable in the current shell', () => {
  it.each(['home', 'discover', 'messages', 'me'] as const)(
    'RT-010/RT-011 returns through Discover before the %s entry tab',
    (entryTab) => {
      const onEntry = navigate(initialNavState, entryTab);
      const onMarketplace = navigate(onEntry, 'marketplace');
      const onDiscover = goBack(onMarketplace);
      expect(onDiscover?.tab).toBe('discover');
      expect(activeRoute(onDiscover!)).toBe('discover');
      if (entryTab !== 'discover') {
        expect(goBack(onDiscover!)?.tab).toBe(entryTab);
      }
    },
  );

  it('RT-010 unwinds Seller Centre to Marketplace and then Discover', () => {
    const onSeller = navigate(navigate(initialNavState, 'messages'), 'sellerCentre');
    expect(activeRoute(goBack(onSeller)!)).toBe('marketplace');
    expect(activeRoute(goBack(goBack(onSeller)!)!)).toBe('discover');
  });

  it('RT-013 preserves Marketplace while the user switches to another tab and back', () => {
    const onMarketplace = navigate(initialNavState, 'marketplace');
    const onMessages = navigate(onMarketplace, 'messages');
    const backToDiscover = goBack(onMessages);
    expect(activeRoute(backToDiscover!)).toBe('marketplace');
  });
});

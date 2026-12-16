/**
 * FYNX semantic design tokens.
 *
 * The Owner-approved direction is premium mirror-glass / pearl-white (P1-004).
 * Tokens are semantic, never raw palette names, so screens ask for `theme.surface`
 * or `theme.textSecondary` and a later palette correction does not touch screen
 * code. Values that could not be measured against a device in this environment
 * are marked as proposals and are covered by the contrast/touch-target tests in
 * `platform/apps/mobile/test/shell.test.tsx`.
 */

export type ThemeMode = 'light' | 'dark';

export interface ColorTokens {
  /** Page background: pearl white, not pure white. */
  readonly canvas: string;
  /** Cards, sheets and rows sitting on the canvas. */
  readonly surface: string;
  /** Recessed or secondary surface. */
  readonly surfaceMuted: string;
  /** Mirror-glass gradient stops used by headers and the tab bar. */
  readonly mirrorStart: string;
  readonly mirrorEnd: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textOnAccent: string;
  /** 1px hairline separators; deliberately low contrast, never used for text. */
  readonly hairline: string;
  readonly accent: string;
  readonly accentMuted: string;
  /** Focus ring for keyboard and switch-control navigation. */
  readonly focus: string;
  readonly success: string;
  readonly warning: string;
  readonly danger: string;
  readonly info: string;
  /** Overlay scrim behind sheets and dialogs. */
  readonly scrim: string;
}

export const colorTokens: Readonly<Record<ThemeMode, ColorTokens>> = Object.freeze({
  light: Object.freeze({
    canvas: '#F7F8FA',
    surface: '#FFFFFF',
    surfaceMuted: '#EEF1F4',
    mirrorStart: '#FFFFFF',
    mirrorEnd: '#E7EBF0',
    textPrimary: '#16181C',
    textSecondary: '#4B5058',
    textOnAccent: '#FBFBF9',
    hairline: '#D9DEE5',
    accent: '#2B2F36',
    accentMuted: '#5A6068',
    focus: '#2F4E75',
    success: '#1F6B4F',
    warning: '#7A5310',
    danger: '#8B2F2F',
    info: '#2F4E75',
    scrim: 'rgba(18, 20, 24, 0.32)',
  }),
  dark: Object.freeze({
    canvas: '#101215',
    surface: '#191C21',
    surfaceMuted: '#22262C',
    mirrorStart: '#23272E',
    mirrorEnd: '#15181C',
    textPrimary: '#F5F4F1',
    textSecondary: '#B9BEC6',
    textOnAccent: '#12151A',
    hairline: '#2E333A',
    accent: '#E9E7E2',
    accentMuted: '#A7ADB5',
    focus: '#9CC0E8',
    success: '#5FBF95',
    warning: '#D9A24A',
    danger: '#E48A8A',
    info: '#9CC0E8',
    scrim: 'rgba(0, 0, 0, 0.55)',
  }),
});

export type TypeRole = 'display' | 'title' | 'headline' | 'body' | 'label' | 'caption';

export interface TypeToken {
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  readonly weight: '400' | '500' | '600';
}

/**
 * Type ramp. Sizes are in density-independent points; every text component also
 * passes `maxFontSizeMultiplier` so OS text scaling cannot overflow a layout.
 */
export const typography: Readonly<Record<TypeRole, TypeToken>> = Object.freeze({
  display: Object.freeze({ fontSize: 32, lineHeight: 38, letterSpacing: -0.4, weight: '600' }),
  title: Object.freeze({ fontSize: 24, lineHeight: 30, letterSpacing: -0.2, weight: '600' }),
  headline: Object.freeze({ fontSize: 20, lineHeight: 26, letterSpacing: -0.1, weight: '600' }),
  body: Object.freeze({ fontSize: 16, lineHeight: 24, letterSpacing: 0, weight: '400' }),
  label: Object.freeze({ fontSize: 14, lineHeight: 20, letterSpacing: 0, weight: '500' }),
  caption: Object.freeze({ fontSize: 12, lineHeight: 16, letterSpacing: 0.1, weight: '400' }),
});

/** OS text scaling ceiling: accessible without destroying the tab bar layout. */
export const maxFontSizeMultiplier = 1.6;

/** 4/8/12/16/24/32 rhythm from the design system, with the extras it needs. */
export const space = Object.freeze({
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  huge: 64,
});

export const radius = Object.freeze({ sm: 8, md: 12, lg: 16, xl: 24, pill: 999 });

export const elevation = Object.freeze({
  none: Object.freeze({ shadowOpacity: 0, shadowRadius: 0, shadowOffsetY: 0, elevation: 0 }),
  level1: Object.freeze({ shadowOpacity: 0.06, shadowRadius: 8, shadowOffsetY: 2, elevation: 1 }),
  level2: Object.freeze({ shadowOpacity: 0.1, shadowRadius: 16, shadowOffsetY: 4, elevation: 3 }),
  level3: Object.freeze({ shadowOpacity: 0.14, shadowRadius: 24, shadowOffsetY: 8, elevation: 6 }),
});

/**
 * Blur is expensive and a known source of dropped frames on low-end Android, so
 * the mirror-glass effect is bounded and never applied to scrolling content.
 */
export const blur = Object.freeze({
  headerBackdrop: 18,
  sheetBackdrop: 24,
  maxRadius: 24,
  allowedSurfaces: Object.freeze(['header', 'tabBar', 'sheet'] as const),
});

export const motion = Object.freeze({
  fast: 120,
  base: 200,
  slow: 320,
  /** Reduced motion collapses transitions instead of removing state changes. */
  reduced: 0,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
});

export const touch = Object.freeze({
  /** Absolute floor. iOS guidance is 44pt, Android 48dp: use the stricter value. */
  minimum: 48,
  iconButton: 48,
  tabBarHeight: 56,
  listRowMin: 56,
  /** Visible indicator can be smaller than the touch area, never the reverse. */
  minVisualIndicator: 24,
});

export const breakpoints = Object.freeze({
  compactMax: 359,
  standardMin: 360,
  standardMax: 599,
  largeMin: 600,
  contentMaxWidth: 560,
  gutter: Object.freeze({ compact: 16, standard: 20, large: 24 }),
});

export type ViewportClass = 'compact' | 'standard' | 'large';

export function viewportClass(width: number): ViewportClass {
  if (width <= breakpoints.compactMax) return 'compact';
  if (width < breakpoints.largeMin) return 'standard';
  return 'large';
}

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : Math.pow((scaled + 0.055) / 1.055, 2.4);
}

function parseHex(hex: string): [number, number, number] {
  const normalized = hex.trim().replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((part) => part + part)
          .join('')
      : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`Not an opaque hex colour: ${hex}`);
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

/** WCAG 2.1 relative luminance. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio between two opaque colours, from 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export const wcag = Object.freeze({
  bodyText: 4.5,
  largeText: 3,
  nonText: 3,
});

export interface Theme {
  readonly mode: ThemeMode;
  readonly colors: ColorTokens;
}

export function theme(mode: ThemeMode = 'light'): Theme {
  return Object.freeze({ mode, colors: colorTokens[mode] });
}

/** Tab order is fixed by the approved five-tab decision and must not be reordered. */
export const tabs = Object.freeze(['home', 'discover', 'create', 'messages', 'me'] as const);

export type TabKey = (typeof tabs)[number];

export const tabLabels: Readonly<Record<TabKey, string>> = Object.freeze({
  home: 'Home',
  discover: 'Discover',
  create: 'Create',
  messages: 'Messages',
  me: 'Me',
});

/** Marketplace lives inside Discover; Seller Centre lives inside Marketplace. */
export const routes = Object.freeze({
  home: '/home',
  discover: '/discover',
  marketplace: '/discover/marketplace',
  sellerCentre: '/discover/marketplace/seller-centre',
  create: '/create',
  messages: '/messages',
  me: '/me',
  notifications: '/notifications',
  notificationPreferences: '/me/settings/notifications',
});

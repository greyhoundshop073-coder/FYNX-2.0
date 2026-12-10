import { describe, expect, it } from 'vitest';
import {
  blur,
  breakpoints,
  colorTokens,
  contrastRatio,
  maxFontSizeMultiplier,
  motion,
  radius,
  routes,
  space,
  tabLabels,
  tabs,
  theme,
  touch,
  typography,
  viewportClass,
  wcag,
  type ThemeMode,
} from '@fynx/design-tokens';

const modes: ThemeMode[] = ['light', 'dark'];

describe('semantic colour tokens', () => {
  it.each(modes)('keeps body text readable on %s surfaces', (mode) => {
    const { colors } = theme(mode);
    for (const background of [colors.canvas, colors.surface, colors.surfaceMuted]) {
      expect(contrastRatio(colors.textPrimary, background)).toBeGreaterThanOrEqual(wcag.bodyText);
      expect(contrastRatio(colors.textSecondary, background)).toBeGreaterThanOrEqual(wcag.bodyText);
    }
  });

  it.each(modes)('keeps the %s focus ring distinguishable', (mode) => {
    const { colors } = theme(mode);
    expect(contrastRatio(colors.focus, colors.canvas)).toBeGreaterThanOrEqual(wcag.nonText);
  });

  it.each(modes)('keeps %s status colours readable', (mode) => {
    const { colors } = theme(mode);
    for (const status of [colors.success, colors.warning, colors.danger, colors.info]) {
      expect(contrastRatio(status, colors.surface)).toBeGreaterThanOrEqual(wcag.nonText);
    }
  });

  it('keeps text on the accent fill readable', () => {
    for (const mode of modes) {
      const { colors } = theme(mode);
      expect(contrastRatio(colors.textOnAccent, colors.accent)).toBeGreaterThanOrEqual(wcag.bodyText);
    }
  });

  it('rejects values that are not opaque hex colours', () => {
    expect(() => contrastRatio('rgba(0,0,0,0.5)', '#FFFFFF')).toThrow();
  });

  it('exposes the same semantic keys in every theme', () => {
    expect(Object.keys(colorTokens.light).sort()).toEqual(Object.keys(colorTokens.dark).sort());
  });
});

describe('layout tokens', () => {
  it('keeps the 4/8/12/16/24/32 rhythm', () => {
    const values = Object.values(space);
    for (const step of [4, 8, 12, 16, 24, 32]) expect(values).toContain(step);
  });

  it('never lets line height fall below the font size', () => {
    for (const token of Object.values(typography)) {
      expect(token.lineHeight).toBeGreaterThanOrEqual(token.fontSize);
    }
  });

  it('caps OS text scaling so layouts survive accessibility sizes', () => {
    expect(maxFontSizeMultiplier).toBeGreaterThan(1);
    expect(maxFontSizeMultiplier).toBeLessThanOrEqual(2);
  });

  it('maps widths to compact, standard and large layouts', () => {
    expect(viewportClass(320)).toBe('compact');
    expect(viewportClass(breakpoints.compactMax)).toBe('compact');
    expect(viewportClass(breakpoints.standardMin)).toBe('standard');
    expect(viewportClass(breakpoints.standardMax)).toBe('standard');
    expect(viewportClass(breakpoints.largeMin)).toBe('large');
    expect(viewportClass(1024)).toBe('large');
  });

  it('keeps radii and blur bounded', () => {
    expect(radius.pill).toBeGreaterThan(radius.xl);
    expect(blur.headerBackdrop).toBeLessThanOrEqual(blur.maxRadius);
    expect(blur.sheetBackdrop).toBeLessThanOrEqual(blur.maxRadius);
    expect(blur.allowedSurfaces).not.toContain('scrollContent');
  });
});

describe('interaction tokens', () => {
  it('meets the stricter platform touch target', () => {
    expect(touch.minimum).toBeGreaterThanOrEqual(44);
    expect(touch.iconButton).toBeGreaterThanOrEqual(touch.minimum);
    expect(touch.tabBarHeight).toBeGreaterThanOrEqual(touch.minimum);
    expect(touch.listRowMin).toBeGreaterThanOrEqual(touch.minimum);
    expect(touch.minVisualIndicator).toBeLessThan(touch.minimum);
  });

  it('collapses motion instead of removing the state change', () => {
    expect(motion.reduced).toBe(0);
    expect(motion.fast).toBeLessThan(motion.base);
    expect(motion.base).toBeLessThan(motion.slow);
  });
});

describe('navigation contract', () => {
  it('keeps the approved five tabs in order', () => {
    expect([...tabs]).toEqual(['home', 'discover', 'create', 'messages', 'me']);
    expect(Object.keys(tabLabels).sort()).toEqual([...tabs].sort());
  });

  it('nests Marketplace under Discover and Seller Centre under Marketplace', () => {
    expect(routes.marketplace.startsWith(`${routes.discover}/`)).toBe(true);
    expect(routes.sellerCentre.startsWith(`${routes.marketplace}/`)).toBe(true);
  });
});

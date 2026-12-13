import { useWindowDimensions } from 'react-native';
import { breakpoints, viewportClass, type ViewportClass } from '@fynx/design-tokens';

export interface Viewport {
  readonly width: number;
  readonly size: ViewportClass;
  readonly gutter: number;
  readonly contentWidth: number;
}

/**
 * Compact (<360), standard (360-599) and large (>=600) layouts are a supported
 * contract, not an accident of the device that happened to be tested.
 */
export function useViewport(): Viewport {
  const measuredWidth = useWindowDimensions().width;
  // React Native Web can report 0 during server rendering before hydration.
  // Use a standard phone viewport fallback rather than emitting negative widths.
  const width = Number.isFinite(measuredWidth) && measuredWidth > 0 ? measuredWidth : 390;
  const size = viewportClass(width);
  const gutter = breakpoints.gutter[size];
  const contentWidth = Math.max(0, Math.min(width - gutter * 2, breakpoints.contentMaxWidth));
  return { width, size, gutter, contentWidth };
}

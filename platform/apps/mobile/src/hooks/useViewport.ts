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
  const { width } = useWindowDimensions();
  const size = viewportClass(width);
  const gutter = breakpoints.gutter[size];
  const contentWidth = Math.min(width - gutter * 2, breakpoints.contentMaxWidth);
  return { width, size, gutter, contentWidth };
}

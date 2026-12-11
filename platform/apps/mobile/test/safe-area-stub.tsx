import type { ReactNode } from 'react';

/**
 * Deterministic stand-in for react-native-safe-area-context in unit tests.
 * Server rendering cannot measure a device, so the double supplies zero insets
 * and the real library stays in the shipping bundle.
 */
export function SafeAreaProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useSafeAreaInsets() {
  return { top: 0, right: 0, bottom: 0, left: 0 };
}

export function useSafeAreaFrame() {
  return { x: 0, y: 0, width: 390, height: 844 };
}

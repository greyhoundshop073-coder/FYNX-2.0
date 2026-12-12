import { createContext, useContext, type ReactNode } from 'react';

/**
 * Deterministic stand-in for react-native-safe-area-context in unit tests.
 * Server rendering cannot measure a device, so the default is zero insets;
 * tests may inject explicit top/bottom values to verify native layout handling.
 */
export interface EdgeInsets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

const zeroInsets: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const InsetsContext = createContext<EdgeInsets>(zeroInsets);

export function SafeAreaProvider({
  children,
  initialMetrics,
}: {
  children: ReactNode;
  initialMetrics?: { frame?: { x: number; y: number; width: number; height: number }; insets?: EdgeInsets } | null;
}) {
  return (
    <InsetsContext.Provider value={initialMetrics?.insets ?? zeroInsets}>
      {children}
    </InsetsContext.Provider>
  );
}

export function useSafeAreaInsets() {
  return useContext(InsetsContext);
}

export function useSafeAreaFrame() {
  return { x: 0, y: 0, width: 390, height: 844 };
}

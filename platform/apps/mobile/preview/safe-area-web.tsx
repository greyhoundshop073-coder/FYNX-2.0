import { createContext, useContext, type ReactNode } from 'react';

/**
 * Web-only stand-in for react-native-safe-area-context.
 *
 * The shipping client imports the real library; its native module cannot be
 * bundled by Vite for the browser preview, so the harness maps the import here.
 * The shim reports zero insets on web and never pretends to know a device's
 * notch geometry, so a preview screenshot cannot be mistaken for device
 * validation.
 */
export interface EdgeInsets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

const zero: EdgeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const InsetsContext = createContext<EdgeInsets>(zero);

export function SafeAreaProvider({
  children,
  initialMetrics,
}: {
  children: ReactNode;
  initialMetrics?: { insets?: EdgeInsets } | null;
}) {
  return <InsetsContext.Provider value={initialMetrics?.insets ?? zero}>{children}</InsetsContext.Provider>;
}

export function useSafeAreaInsets(): EdgeInsets {
  return useContext(InsetsContext);
}

export function useSafeAreaFrame() {
  return { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
}

export function SafeAreaView({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

import { createContext, useContext, type ReactNode } from 'react';
import { theme as buildTheme, type Theme, type ThemeMode } from '@fynx/design-tokens';

const ThemeContext = createContext<Theme>(buildTheme('light'));

export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: ReactNode }) {
  return <ThemeContext.Provider value={buildTheme(mode)}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

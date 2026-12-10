import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../src/theme/ThemeProvider';

/**
 * Native root. Expo Router supplies the SafeAreaProvider; the theme provider is
 * the same one the preview host and the tests use, so the native binary renders
 * the approved pearl-white surfaces rather than a default white page.
 */
export default function RootLayout() {
  return (
    <ThemeProvider mode="light">
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}

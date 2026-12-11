import { defineConfig } from 'vitest/config';
import path from 'node:path';

/**
 * Shell tests render the real components through react-native-web and assert on
 * the produced markup, so a broken tab order or a missing Marketplace entry
 * fails here rather than in review.
 */
export default defineConfig({
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      'react-native-safe-area-context': path.resolve(__dirname, 'test/safe-area-stub.tsx'),
      '@fynx/design-tokens': path.resolve(__dirname, '../../packages/design-tokens/src/index.ts'),
      'expo-secure-store': path.resolve(__dirname, 'test/expo-secure-store-stub.ts'),
    },
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.jsx', '.js'],
  },
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'node',
    include: ['test/**/*.test.tsx', 'test/**/*.test.ts'],
  },
});

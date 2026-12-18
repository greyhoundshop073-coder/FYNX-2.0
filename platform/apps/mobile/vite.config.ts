import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

/**
 * The preview harness renders the real React Native shell through
 * react-native-web so reviewers and CI can inspect it in a browser. It is a
 * review tool, not the shipping target: the shipping target is the Expo build.
 */
export default defineConfig({
  root: path.resolve(__dirname, 'preview'),
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      /**
       * The real safe-area library ships a native module that Vite cannot bundle
       * for the browser. The harness maps it to a zero-inset shim so the preview
       * stays buildable; the shipping app keeps the real library.
       */
      'react-native-safe-area-context': path.resolve(__dirname, 'preview/safe-area-web.tsx'),
      // The browser preview never invokes native camera APIs; use a safe web stub.
      'expo-image-picker': path.resolve(__dirname, 'test/expo-image-picker-stub.ts'),
      '@fynx/design-tokens': path.resolve(__dirname, '../../packages/design-tokens/src/index.ts'),
    },
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.jsx', '.js'],
  },
  plugins: [react()],
  server: { host: '0.0.0.0', port: 4321, strictPort: true },
  build: { outDir: path.resolve(__dirname, 'preview-dist'), emptyOutDir: true },
});

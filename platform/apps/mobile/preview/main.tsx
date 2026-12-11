import { createRoot } from 'react-dom/client';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { App } from '../src/App';

const container = document.getElementById('root');
if (container === null) throw new Error('Preview root element is missing');

/**
 * Zero insets keep the harness deterministic for screenshots; device insets are
 * supplied by the native shell at runtime.
 */
const insets = { top: 0, right: 0, bottom: 0, left: 0 };
const frame = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };

createRoot(container).render(
  <SafeAreaProvider initialMetrics={{ frame, insets }}>
    <App />
  </SafeAreaProvider>,
);

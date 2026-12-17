/**
 * main.tsx: the entry point of the APDS Builder, the first file the browser runs.
 *
 * Where it lives: apps/builder/src. Vite loads it from index.html, and it mounts <App /> at /design/builder/.
 * Problem: the builder needs to start in the right order: adaptive performance first, then the
 * element and component catalogue, then the React tree. Doing it out of order leaves the palette
 * empty or the first render slow.
 * What it does: connects the adaptive module (economy mode on weak devices) to the feedback
 * toasts, registers the built-in elements (registerElements), discovers the component packages
 * under packages/*, and renders App inside StrictMode with the shared ToastHost.
 * Gotcha: the import order is intentional. Keep registerElements and discoverPackages before the
 * render, and keep the CSS imports at the top so styles load before the first paint.
 */
import '@apds/adaptive/adaptive.css';
import { connectAdaptiveToFeedback, startAdaptive } from '@apds/adaptive';
import { ToastHost } from '@apds/feedback';
import { I18nProvider } from '@apds/i18n';
import { BlueLightFilter } from '@apds/tokens';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { registerElements } from './elements';
import { discoverPackages } from './registry';
import './styles.css';

// Own elements first, then whatever other packages export from variants.ts or builder.ts.
registerElements();
discoverPackages();

startAdaptive();
connectAdaptiveToFeedback();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <I18nProvider>
        <App />
        <ToastHost />
        <BlueLightFilter />
      </I18nProvider>
    </StrictMode>,
  );
}

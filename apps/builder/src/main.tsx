/**
 * main.tsx: the entry point of the Blue Design Builder, the first file the browser runs.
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
import '@blue-design/adaptive/adaptive.css';
import { connectAdaptiveToFeedback, startAdaptive } from '@blue-design/adaptive';
import { AppContextMenu } from '@blue-design/commands';
import { ToastHost } from '@blue-design/feedback';
import { I18nProvider } from '@blue-design/i18n';
import { BlueLightFilter } from '@blue-design/tokens';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { useT } from './catalog';
import { registerElements } from './elements';
import { discoverPackages } from './registry';
import './styles.css';

// Own elements first, then whatever other packages export from variants.ts or builder.ts.
registerElements();
discoverPackages();

startAdaptive();
connectAdaptiveToFeedback();

/** The built page carries the French title for link previews; the tab follows the chosen language. */
function PageTitle() {
  const t = useT();
  const title = t('Builder.Page.Title');
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <I18nProvider>
        <PageTitle />
        <App />
        <AppContextMenu />
        <ToastHost />
        <BlueLightFilter />
      </I18nProvider>
    </StrictMode>,
  );
}

/**
 * main.tsx: the entry point of the Blue Design wiki (the site at /design), the first file the browser runs.
 *
 * Where it lives: apps/site/src, loaded by index.html. The site is the front door of Blue Design: the
 * wiki, the roadmap, the status page and the design system's documentation all start here.
 * Problem: the wiki must start every shared service in a fixed order (adaptive performance,
 * feedback, particles, translations, data fetching, routing) so the first page is right.
 * What it does: starts the adaptive module, connects it to feedback and particles, provides the
 * translations (I18nProvider) and the query client, then mounts the router.
 * Gotcha: keep the adaptive services before the first render, so the first frame already uses the right quality.
 */
import '@blue-design/adaptive/adaptive.css';
import {
  connectAdaptiveToFeedback,
  connectAdaptiveToParticles,
  startAdaptive,
} from '@blue-design/adaptive';
import { AppContextMenu } from '@blue-design/commands';
import { I18nProvider } from '@blue-design/i18n';
import { setUpdateWaiting } from '@blue-design/shell';
import { setParticleQuality } from '@blue-design/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installConsoleBuffer } from './debugLog';
import { restoreXray } from './farm/xray';
import { router } from './router';
import { startShowIds } from './showIds';
import { registerServiceWorker } from './sw-register';
import { ShortcutSyncMount } from './useShortcutSync';
import './styles.css';

installConsoleBuffer(console);
startShowIds();
// A saved design lens is on before the first paint of the page.
restoreXray();
startAdaptive();
// Rules parse with zod: start them in their own chunk so zod stays out of the first load.
void import('@blue-design/automations/start').then((m) => m.startAutomations());
connectAdaptiveToFeedback();
connectAdaptiveToParticles(setParticleQuality);
registerServiceWorker(setUpdateWaiting);
const queryClient = new QueryClient();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <ShortcutSyncMount />
          <RouterProvider router={router} />
          <AppContextMenu />
        </QueryClientProvider>
      </I18nProvider>
    </StrictMode>,
  );
}

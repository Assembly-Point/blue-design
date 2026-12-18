/**
 * boot.tsx: starts every shared service of the APDS wiki and mounts the app, loaded behind the splash.
 *
 * Where it lives: apps/site/src. main.tsx imports it dynamically, so the splash screen paints first.
 * Problem: the wiki must start every shared service in a fixed order (adaptive performance,
 * feedback, particles, translations, data fetching, routing) so the first page is right.
 * What it does: starts the adaptive module, connects it to feedback and particles, provides the
 * translations (I18nProvider) and the query client, then renders the router into the root main.tsx made.
 * Gotcha: keep the adaptive services before the first render, so the first frame already uses the right quality.
 */
import {
  connectAdaptiveToFeedback,
  connectAdaptiveToParticles,
  startAdaptive,
} from '@apds/adaptive';
import { startAutomations } from '@apds/automations';
import { I18nProvider } from '@apds/i18n';
import { setUpdateWaiting } from '@apds/shell';
import { setParticleQuality } from '@apds/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { installConsoleBuffer } from './debugLog';
import { router } from './router';
import { startShowIds } from './showIds';
import { registerServiceWorker } from './sw-register';
import { ShortcutSyncMount } from './useShortcutSync';

/** Start the services, then replace whatever the root shows (the splash) with the app. */
export function startApp(root: Root): void {
  installConsoleBuffer(console);
  startShowIds();
  startAdaptive();
  startAutomations();
  connectAdaptiveToFeedback();
  connectAdaptiveToParticles(setParticleQuality);
  registerServiceWorker(setUpdateWaiting);
  const queryClient = new QueryClient();

  root.render(
    <StrictMode>
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <ShortcutSyncMount />
          <RouterProvider router={router} />
        </QueryClientProvider>
      </I18nProvider>
    </StrictMode>,
  );
}

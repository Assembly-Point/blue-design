/**
 * main.tsx: the entry point of the APDS demo app, the first file the browser runs.
 *
 * Where it lives: apps/demo/src, loaded by index.html and served at /design/demo/.
 * Problem: the demo is the test bed for every APDS feature, so it must start every shared service
 * (adaptive performance, feedback toasts, particle quality, data fetching, routing) in one fixed order.
 * What it does: starts the adaptive module and connects it to feedback and to particles, sets up
 * the TanStack Query client for server data, and mounts RouterProvider inside StrictMode.
 * Gotcha: the order is intentional. The adaptive services start before the first render so the
 * first frame already uses the right quality.
 */
import '@apds/adaptive/adaptive.css';
import {
  connectAdaptiveToFeedback,
  connectAdaptiveToParticles,
  startAdaptive,
} from '@apds/adaptive';
import { setParticleQuality } from '@apds/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { router } from './router';
import './styles.css';

startAdaptive();
connectAdaptiveToFeedback();
connectAdaptiveToParticles(setParticleQuality);
const queryClient = new QueryClient();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  );
}

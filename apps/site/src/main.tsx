import '@apds/adaptive/adaptive.css';
import {
  connectAdaptiveToFeedback,
  connectAdaptiveToParticles,
  startAdaptive,
} from '@apds/adaptive';
import { I18nProvider } from '@apds/i18n';
import { setParticleQuality } from '@apds/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installConsoleBuffer } from './debugLog';
import { router } from './router';
import './styles.css';

installConsoleBuffer(console);
startAdaptive();
connectAdaptiveToFeedback();
connectAdaptiveToParticles(setParticleQuality);
const queryClient = new QueryClient();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </I18nProvider>
    </StrictMode>,
  );
}

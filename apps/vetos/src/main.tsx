import '@apds/adaptive/adaptive.css';
import { connectAdaptiveToFeedback, startAdaptive } from '@apds/adaptive';
import { ToastHost } from '@apds/feedback';
import { BlueLightFilter } from '@apds/tokens';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// Each package's own stylesheet, so its variants look right in the frames (tokens come from styles.css).
import.meta.glob(['../../../packages/*/src/*.css', '!../../../packages/{tokens,ui}/**'], {
  eager: true,
});

startAdaptive();
connectAdaptiveToFeedback();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
      <ToastHost />
      <BlueLightFilter />
    </StrictMode>,
  );
}

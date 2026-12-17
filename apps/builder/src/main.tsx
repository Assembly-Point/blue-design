import '@apds/adaptive/adaptive.css';
import { connectAdaptiveToFeedback, startAdaptive } from '@apds/adaptive';
import { ToastHost } from '@apds/feedback';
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
      <App />
      <ToastHost />
    </StrictMode>,
  );
}

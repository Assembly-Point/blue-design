import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { stableMode } from '@apds/ui/stable-mode';
import { firstPaint } from '@apds/tokens/first-paint';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/design/vetos/',
  plugins: [firstPaint(), react(), tailwindcss(), stableMode()],
  // The site build runs first and owns dist/design, so this build must not empty it.
  build: { outDir: '../../dist/design/vetos', emptyOutDir: false },
  server: { port: 5176, proxy: { '/design/api': 'http://localhost:8787' } },
});

import { firstPaint } from '@apds/tokens/first-paint';
import { buildDefines } from '@apds/ui/build-info';
import { stableMode } from '@apds/ui/stable-mode';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/design/demo/',
  plugins: [firstPaint(), react(), tailwindcss(), stableMode()],
  define: buildDefines(
    new URL('./package.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  ),
  // The site build runs first and owns dist/design, so this build must not empty it.
  build: { outDir: '../../dist/design/demo', emptyOutDir: false },
  server: { port: 5175, proxy: { '/design/api': 'http://localhost:8787' } },
});

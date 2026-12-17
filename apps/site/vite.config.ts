import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { buildDefines } from '@apds/ui/build-info';
import { stableMode } from '@apds/ui/stable-mode';
import { firstPaint } from '@apds/tokens/first-paint';
import { defineConfig, type Plugin } from 'vite';

// The roadmap lives in site/roadmap.json (single source). Build copies it; dev serves it from there.
const roadmap = (): Plugin => ({
  name: 'apds-roadmap-dev',
  configureServer(server) {
    server.middlewares.use('/design/roadmap.json', (_req, res) => {
      res.setHeader('content-type', 'application/json');
      res.end(readFileSync(new URL('../../site/roadmap.json', import.meta.url)));
    });
  },
});

export default defineConfig({
  base: '/design/',
  define: buildDefines(new URL('./package.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  plugins: [firstPaint(), react(), tailwindcss(), stableMode(), roadmap()],
  build: { outDir: '../../dist/design', emptyOutDir: true },
  server: { port: 5174, proxy: { '/design/api': 'http://localhost:8787' } },
});

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stableMode } from '@apds/ui/stable-mode';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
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

// components.json is generated from @apds/specs; dev serves the same manifest the build writes.
const components = (): Plugin => ({
  name: 'apds-components-dev',
  configureServer(server) {
    server.middlewares.use('/design/components.json', async (_req, res) => {
      const { componentsManifest } = await server.ssrLoadModule(
        fileURLToPath(new URL('../../packages/specs/src/manifest.ts', import.meta.url)),
      );
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(componentsManifest, null, 2));
    });
  },
});

export default defineConfig({
  base: '/design/',
  plugins: [react(), tailwindcss(), stableMode(), roadmap(), components()],
  build: { outDir: '../../dist/design', emptyOutDir: true },
  server: { port: 5174, proxy: { '/design/api': 'http://localhost:8787' } },
});

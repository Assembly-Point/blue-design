/**
 * vite.config.ts: build and dev-server settings for the Blue Design wiki (the site at /design).
 *
 * Where it lives: apps/site, next to package.json. It is built first, and the other apps add their
 * own output after it, so this file decides what lands in dist/design.
 * Problem: the site must be served under /design/ with the right version and build time shown in the
 * About page, and its build must own the output folder without deleting the other apps' output.
 * What it does: reads the package version at build time, sets the base path, and writes the build
 * into dist/design. It also defines the values the app shows about itself.
 * Gotcha: the site build runs first and owns dist/design, so the other app builds must not empty it.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bootSplash } from '@blue-design/meta/boot-splash';
import { firstPaint } from '@blue-design/tokens/first-paint';
import { buildDefines } from '@blue-design/ui/build-info';
import { stableMode } from '@blue-design/ui/stable-mode';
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

// components.json is generated from @blue-design/specs; dev serves the same manifest the build writes.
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
  define: buildDefines(
    new URL('./package.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  ),
  plugins: [
    firstPaint(),
    // Painted before the bundle loads, in the --ap-bg colours of packages/tokens/src/tokens.css.
    bootSplash({
      name: 'Blue Design',
      icon: '/design/apple-touch-icon.png',
      background: { dark: '#0e1116', light: '#f6f7f9' },
      text: { dark: '#e6e8ee', light: '#1b1f27' },
      accent: { dark: '#7CF2C4', light: '#0b6b4c' },
    }),
    react(),
    tailwindcss(),
    stableMode(),
    roadmap(),
    components(),
  ],
  build: { outDir: '../../dist/design', emptyOutDir: true },
  server: { port: 5174, proxy: { '/design/api': 'http://localhost:8787' } },
});

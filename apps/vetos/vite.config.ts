/**
 * vite.config.ts: build and dev-server settings for the Vetos app.
 *
 * Where it lives: apps/vetos, next to package.json. The root build runs the site first, then this app.
 * Problem: Vetos must be served at /design/vetos/ with the same base as the site, and its API calls
 * (/design/api) must reach the Worker during development.
 * What it does: sets the base path, adds React, Tailwind and the stable-mode plugin, proxies
 * /design/api to the local Worker on port 8787, and builds into dist/design/vetos without emptying
 * the site's output.
 * Gotcha: emptyOutDir is false on purpose, or the build would delete the site built just before.
 * The dev port here (5176) is the same as the builder's, so run only one of them at a time.
 */
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { buildDefines } from '@apds/ui/build-info';
import { stableMode } from '@apds/ui/stable-mode';
import { firstPaint } from '@apds/tokens/first-paint';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/design/vetos/',
  plugins: [firstPaint(), react(), tailwindcss(), stableMode()],
  define: buildDefines(new URL('./package.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
  // The site build runs first and owns dist/design, so this build must not empty it.
  build: { outDir: '../../dist/design/vetos', emptyOutDir: false },
  server: { port: 5176, proxy: { '/design/api': 'http://localhost:8787' } },
});

/**
 * vite.config.ts: build and dev-server settings for the Blue Design Builder.
 *
 * Where it lives: apps/builder, next to package.json. The root build script runs the site first,
 * then this app, and the output lands inside the site's dist folder.
 * Problem: the builder must be served at /design/builder/ on alderoberge.com, next to the wiki,
 * and must start on a fixed local port so the e2e tests and developers know where to find it.
 * What it does: sets the base path, adds the React and Tailwind plugins, runs the dev server on
 * port 5176, and builds into dist/design/builder without emptying the site's output.
 * Gotcha: emptyOutDir is false on purpose. Turning it on would delete the site built just before.
 */

import { buildDefines } from '@blue-design/ui/build-info';
import { stableMode } from '@blue-design/ui/stable-mode';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/design/builder/',
  plugins: [react(), tailwindcss(), stableMode()],
  define: buildDefines(
    new URL('./package.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  ),
  // The site build runs first and owns dist/design, so this build must not empty it.
  build: { outDir: '../../dist/design/builder', emptyOutDir: false },
  server: { port: 5176 },
});

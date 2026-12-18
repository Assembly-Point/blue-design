/**
 * playwright.config.ts: how the end-to-end tests for the Blue Design Builder run in a real browser.
 *
 * Where it lives: apps/builder, next to vite.config.ts. Tests live in e2e/.
 * Problem: the builder's most important flows (drag a block onto the page, export it) must keep
 * working in a real browser, not only in unit tests.
 * What it does: starts the builder with Vite on port 5176 (no Worker needed), points the tests at
 * that address, and allows downloads so the exported HTML can be checked.
 * Gotcha: the server starts on its own, but the port must be free. A leftover dev server on 5176
 * makes the run fail, so stop it first.
 */
import { defineConfig } from '@playwright/test';

// Standalone: serves the builder with Vite, no Worker needed.
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:5176', acceptDownloads: true },
  webServer: {
    command: 'npx vite --port 5176 --strictPort',
    url: 'http://localhost:5176/design/builder/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});

/**
 * playwright.config.ts: how the end-to-end browser tests build and start the app
 * Playwright drives a real browser against the built site, so this file tells it where the tests are and how to start the server.
 * testDir points at the e2e folder, and the base URL is the local Worker on port 8790.
 * Before the tests run, the webServer command builds the site, applies the local D1 migrations and starts wrangler dev.
 * The health URL is polled until it answers, so the tests never start against a server that is still booting.
 * Run the suite with npx playwright test, and expect the first run to be slow because it builds everything.
 */

import { defineConfig } from '@playwright/test';

// Runs against the built site served by the real Worker (wrangler dev).
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:8790' },
  webServer: {
    command:
      'npm run build && npx wrangler d1 migrations apply apds --local && npx wrangler dev --port 8790',
    url: 'http://localhost:8790/design/api/health',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});

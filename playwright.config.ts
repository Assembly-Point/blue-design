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

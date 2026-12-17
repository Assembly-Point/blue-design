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

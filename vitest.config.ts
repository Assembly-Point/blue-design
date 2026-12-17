/**
 * vitest.config.ts: where the unit tests are found and how they run
 * Vitest runs the fast unit tests on plain Node, without a browser, so this file tells it which folders to scan.
 * The include list covers the packages, the worker and the vetos and builder apps, and only files named *.test.ts are picked up.
 * The environment is node, which is why tests that need the DOM must bring their own fake objects.
 * Run the suite with npm test, and run a single file by passing its path, which is faster while you work.
 * Playwright tests in the e2e folder are not run here: they have their own config in playwright.config.ts.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'packages/**/*.test.ts',
      'scripts/**/*.test.ts',
      'worker/**/*.test.ts',
      'apps/vetos/**/*.test.ts',
      'apps/builder/**/*.test.ts',
      'apps/demo/**/*.test.ts',
      'apps/site/**/*.test.ts',
      'scripts/**/*.test.mjs',
    ],
  },
});

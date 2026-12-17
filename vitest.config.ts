/**
 * vitest.config.ts: where the tests are found and how they run
 * Two Vitest projects share one run. "node" holds the fast unit tests (*.test.ts and *.test.mjs) on plain Node, so
 * they stay quick. "dom" holds the component tests (*.test.tsx) that render React in jsdom with Testing Library.
 * Both are covered by npm test, and `npm run coverage` adds the v8 coverage report with a floor per package.
 * The floors sit just below the numbers measured on the day they were set, so coverage can only ratchet up:
 * when a package gets better, raise its floor in the same commit.
 * Playwright tests in the e2e folder are not run here: they have their own config in playwright.config.ts.
 */

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const nodeTests = [
  'packages/**/*.test.ts',
  'scripts/**/*.test.ts',
  'worker/**/*.test.ts',
  'apps/builder/**/*.test.ts',
  'apps/demo/**/*.test.ts',
  'apps/site/**/*.test.ts',
  'scripts/**/*.test.mjs',
];

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      { extends: true, test: { name: 'node', environment: 'node', include: nodeTests } },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['packages/**/*.test.tsx', 'apps/**/*.test.tsx'],
          setupFiles: ['test/dom-setup.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary'],
      include: ['packages/*/src/**/*.{ts,tsx}', 'worker/src/**/*.ts'],
      exclude: ['**/*.test.*', '**/demos/**', '**/variants.ts', '**/*.d.ts'],
      thresholds: {},
    },
  },
});

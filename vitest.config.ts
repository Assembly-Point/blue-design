/**
 * vitest.config.ts: where the tests are found and how they run
 * Two Vitest projects share one run. "node" holds the fast unit tests (*.test.ts and *.test.mjs) on plain Node, so
 * they stay quick. "dom" holds the component tests (*.test.tsx) that render React in jsdom with Testing Library.
 * Both are covered by npm test, and `npm run coverage` adds the v8 coverage report with a floor per package.
 * The floors sit just below the numbers measured on the day they were set, so coverage can only ratchet up:
 * when a package gets better, raise its floor in the same commit.
 * Playwright tests in the e2e folder are not run here: they have their own config in playwright.config.ts.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Resolve workspace packages to this checkout's sources from their package.json "exports", never through
// node_modules: a git worktree whose node_modules links to another checkout would otherwise load that checkout's
// packages, and a second copy of a module (the i18n catalog registry) splits shared state.
const workspaceAliases = readdirSync('packages').flatMap((dir) => {
  const pkg = JSON.parse(readFileSync(`packages/${dir}/package.json`, 'utf8')) as {
    name: string;
    exports: Record<string, string>;
  };
  return Object.entries(pkg.exports).map(([sub, target]) => ({
    find: new RegExp(
      `^${(pkg.name + sub.slice(1)).replace(/[.*+?^${}()|[\]\\/]/g, (c) => `\\${c}`)}(\\?.*)?$`,
    ),
    replacement: `${resolve('packages', dir, target)}$1`,
  }));
});

const nodeTests = [
  'packages/**/*.test.ts',
  'scripts/**/*.test.ts',
  'worker/**/*.test.ts',
  'apps/builder/**/*.test.ts',
  'apps/site/**/*.test.ts',
  'scripts/**/*.test.mjs',
];

export default defineConfig({
  plugins: [react()],
  resolve: { alias: workspaceAliases },
  test: {
    // Repo-wide scans and barrel imports are slow on the busy self-hosted runner; 5 s flaked Deploy.
    // Per-test overrides still win; set them only where a test truly needs more.
    testTimeout: 30_000,
    hookTimeout: 30_000,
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
      reporter: ['text-summary', 'json'],
      include: ['packages/*/src/**/*.{ts,tsx}', 'worker/src/**/*.ts'],
      exclude: ['**/*.test.*', '**/demos/**', '**/variants.ts', '**/*.d.ts'],
      // Statement and function floors per package, one point under the measured value. Raise them as tests land.
      thresholds: {
        'packages/adaptive/src/**': { statements: 52, functions: 37 },
        'packages/audio/src/**': { statements: 12, functions: 10 },
        'packages/charts/src/**': { statements: 34, functions: 25 },
        'packages/commands/src/**': { statements: 63, functions: 53 },
        'packages/core/src/**': { statements: 75, functions: 71 },
        'packages/data/src/**': { statements: 61, functions: 53 },
        'packages/feedback/src/**': { statements: 58, functions: 59 },
        'packages/i18n/src/**': { statements: 85, functions: 79 },
        'packages/meta/src/**': { statements: 79, functions: 80 },
        'packages/shell/src/**': { statements: 34, functions: 27 },
        'packages/specs/src/**': { statements: 99, functions: 99 },
        'packages/system-client/src/**': { statements: 40, functions: 29 },
        'packages/systems/src/**': { statements: 49, functions: 38 },
        'packages/three/src/**': { statements: 32, functions: 20 },
        'packages/tokens/src/**': { statements: 59, functions: 34 },
        'packages/ui/src/**': { statements: 19, functions: 15 },
        'packages/variants/src/**': { statements: 79, functions: 49 },
        'worker/src/**': { statements: 81, functions: 79 },
      },
    },
  },
});

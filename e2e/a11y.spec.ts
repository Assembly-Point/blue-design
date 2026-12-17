/**
 * a11y.spec.ts: automated accessibility check of every page of the site, the demo and the builder
 * It visits each route listed in scripts/routes.mjs (plus the root of each app) in light and dark, at phone size
 * (375x812) and desktop size (1280x800), runs axe-core on the rendered page, and fails when axe reports a
 * serious or critical violation. The failure message lists every violation with its rule, the page, and the
 * first elements it hit, so a fix can start from the message alone.
 * Moderate and minor findings are not failures here: they are tracked in handoffs/OPEN.md.
 * Run against any running server with E2E_BASE_URL=http://localhost:8796 npx playwright test e2e/a11y.spec.ts.
 * Automated checks catch roughly a third of real problems, so this complements the manual keyboard and screen reader review.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ROUTES } from '../scripts/routes.mjs';

const paths: string[] = [];
for (const [base, pages] of Object.entries(ROUTES)) {
  if (base !== '/design/demo') paths.push(`${base}/`);
  for (const p of pages) paths.push(`${base}/${p}`);
}

const viewports = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'desktop', width: 1280, height: 800 },
] as const;
const schemes = ['light', 'dark'] as const;

for (const scheme of schemes) {
  for (const vp of viewports) {
    test.describe(`a11y ${scheme} ${vp.name}`, () => {
      test.use({ colorScheme: scheme, viewport: { width: vp.width, height: vp.height } });

      for (const path of paths) {
        test(path, async ({ page }) => {
          const res = await page.goto(path);
          expect(res?.status(), `${path} should load`).toBeLessThan(400);
          await page.waitForLoadState('networkidle');
          // Let entrance animations finish so contrast is measured on the settled colors.
          await page.waitForTimeout(400);
          const builder = new AxeBuilder({ page }).withTags([
            'wcag2a',
            'wcag2aa',
            'wcag21a',
            'wcag21aa',
            'wcag22aa',
          ]);
          // The comparisons page reproduces other libraries' own button and tab colors on purpose: their contrast is theirs.
          if (path === '/design/comparisons') builder.disableRules(['color-contrast']);
          const results = await builder.analyze();
          const bad = results.violations.filter(
            (v) => v.impact === 'serious' || v.impact === 'critical',
          );
          const report = bad
            .map(
              (v) =>
                `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} elements)\n` +
                v.nodes
                  .slice(0, 3)
                  .map((n) => `    ${n.target.join(' ')}`)
                  .join('\n'),
            )
            .join('\n');
          expect(bad, `${scheme} ${vp.name} ${path}\n${report}`).toEqual([]);
        });
      }
    });
  }
}

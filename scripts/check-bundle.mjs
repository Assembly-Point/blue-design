/**
 * check-bundle.mjs: fails when the built site grows past its size budget.
 *
 * Context: every app that adopts Blue Design pays for its JavaScript on first load, so growth must
 * be a decision, not an accident. Runs after `node scripts/build.mjs` (CI does both).
 * What it measures, all gzip -9 (close to what a browser downloads):
 * - first load: the JS and CSS that dist/design/index.html links directly;
 * - all JS: every .js file under dist, lazy chunks included.
 * It also fails when the first-load CSS does not declare the Lexend font: the site looked fine in dev
 * while production fell back to a system font (2026-12-19).
 * The limits live in scripts/bundle-budget.json. Raise one only on purpose, in the same PR as
 * the change that needs it, and say why in the PR.
 * Usage: node scripts/check-bundle.mjs [--json]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { firstLoadAssets, overBudget } from './check-bundle-lib.mjs';

const DIST = 'dist';
const html = join(DIST, 'design', 'index.html');
if (!existsSync(html)) {
  console.error(
    'check-bundle: dist/design/index.html is missing. Run node scripts/build.mjs first.',
  );
  process.exit(1);
}

const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const first = firstLoadAssets(readFileSync(html, 'utf8'));
// Asset URLs are /design/assets/x.js; on disk that is dist/design/assets/x.js.
const sizeOf = (urls) => urls.reduce((sum, u) => sum + gz(join(DIST, u)), 0);
const allJs = walk(DIST).filter((p) => p.endsWith('.js'));
const measured = {
  firstLoadJsGzip: sizeOf(first.js),
  firstLoadCssGzip: sizeOf(first.css),
  allJsGzip: allJs.reduce((sum, p) => sum + gz(p), 0),
};

const firstCss = first.css.map((u) => readFileSync(join(DIST, u), 'utf8')).join('');
if (!/@font-face\s*\{[^}]*Lexend Variable/.test(firstCss)) {
  console.error(
    'check-bundle: the first-load CSS has no @font-face for Lexend Variable (packages/ui/src/theme.css imports it).',
  );
  process.exit(1);
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(measured, null, 2));
  process.exit(0);
}

const budget = JSON.parse(readFileSync('scripts/bundle-budget.json', 'utf8'));
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const fails = overBudget(measured, budget.limits);
for (const [key, value] of Object.entries(measured)) {
  const limit = budget.limits[key];
  console.log(`${fails.includes(key) ? 'over' : 'ok'}: ${key} ${kb(value)} of ${kb(limit)}`);
}
if (fails.length) {
  const largest = allJs
    .map((p) => [p, gz(p)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([p, n]) => `  ${kb(n)}  ${p}`)
    .join('\n');
  console.error(
    `\nOver the bundle budget (scripts/bundle-budget.json). Largest JS files:\n${largest}`,
  );
  process.exit(1);
}

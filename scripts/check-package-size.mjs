/**
 * check-package-size.mjs: fails when a built package's JavaScript grows past its budget, and when
 * a built entry does not load.
 *
 * Context: scripts/check-bundle.mjs guards the site; this guards what other apps download from
 * each package. Run after scripts/build-packages.mjs. Sizes are gzip -9 of every .js under
 * packages/<name>/dist (shared chunks included, dependencies are external so not counted).
 * Budgets live in scripts/package-size-budget.json (measured size + 15%). Raise one only on
 * purpose, in the same change as the code that needs it. `--write` re-measures and rewrites it.
 * Usage: node scripts/check-package-size.mjs [--write]
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { listPackages, NOT_BUILDABLE } from './packages-lib.mjs';

const BUDGET_FILE = 'scripts/package-size-budget.json';
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const measured = {};
const missing = [];
for (const p of listPackages()) {
  if (NOT_BUILDABLE[p.dir]) continue;
  const dist = join(p.root, 'dist');
  if (!existsSync(dist)) {
    console.error(
      `check-package-size: ${p.json.name} has no dist. Run node scripts/build-packages.mjs first.`,
    );
    process.exit(1);
  }
  // Every file the built manifest exports must exist, or a consumer's import would fail.
  const manifest = JSON.parse(readFileSync(join(dist, 'package.json'), 'utf8'));
  const named = (v) => (typeof v === 'string' ? [v] : Object.values(v).flatMap(named));
  for (const f of Object.values(manifest.exports ?? {}).flatMap(named)) {
    if (!existsSync(join(dist, f)))
      missing.push(`${p.dir}: exports ${f} but dist has no such file`);
  }
  measured[p.dir] = walk(dist)
    .filter((f) => f.endsWith('.js'))
    .reduce((sum, f) => sum + gzipSync(readFileSync(f), { level: 9 }).length, 0);
}

if (process.argv.includes('--write')) {
  if (missing.length) {
    console.error(missing.join('\n'));
    process.exit(1);
  }
  const budget = Object.fromEntries(
    Object.entries(measured).map(([k, v]) => [k, Math.ceil((v * 1.15) / 100) * 100]),
  );
  writeFileSync(BUDGET_FILE, `${JSON.stringify(budget, null, 2)}\n`);
  console.log(`check-package-size: wrote ${BUDGET_FILE}`);
  process.exit(0);
}

const budget = JSON.parse(readFileSync(BUDGET_FILE, 'utf8'));
const problems = [...missing];
for (const [dir, size] of Object.entries(measured)) {
  const limit = budget[dir];
  if (limit === undefined) problems.push(`${dir}: no budget (run with --write once and review)`);
  else if (size > limit) problems.push(`${dir}: ${size} B gzip is over the ${limit} B budget`);
}
if (problems.length) {
  console.error(
    `check-package-size: ${problems.length} problem(s)\n${problems.map((m) => `  ${m}`).join('\n')}`,
  );
  process.exit(1);
}
console.log(
  `ok: ${Object.keys(measured).length} packages within budget (${Object.entries(measured)
    .map(([k, v]) => `${k} ${(v / 1024).toFixed(1)} kB`)
    .join(', ')})`,
);

/**
 * check-package-imports.mjs: fails when a package's source imports a module it does not declare.
 *
 * Context: a package is consumed from its built dist (npm pack packages/<name>/dist), where only
 * the declared dependencies and peers are installed. An import that is missing from the manifest
 * works in this workspace (hoisting hides it) and breaks for every outside consumer.
 * Scans non-test .ts/.tsx source and compares bare specifiers with the manifest.
 * Usage: node scripts/check-package-imports.mjs
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { listPackages } from './packages-lib.mjs';

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const isSource = (f) =>
  /\.(ts|tsx)$/.test(f) && !/\.(test|spec)\.(ts|tsx)$/.test(f) && !f.endsWith('.d.ts');
const SPEC = /(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;
const packageName = (spec) =>
  spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];

const problems = [];
for (const p of listPackages()) {
  const declared = new Set([
    ...Object.keys(p.json.dependencies ?? {}),
    ...Object.keys(p.json.peerDependencies ?? {}),
    p.json.name,
  ]);
  const undeclared = new Set();
  for (const file of walk(join(p.root, 'src')).filter(isSource)) {
    const code = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1');
    for (const [, spec] of code.matchAll(SPEC)) {
      if (spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('node:')) continue;
      if (!declared.has(packageName(spec)))
        undeclared.add(`${packageName(spec)} (${file.slice(p.root.length + 1)})`);
    }
  }
  for (const u of undeclared) problems.push(`${p.json.name}: imports ${u} but does not declare it`);
}
if (problems.length) {
  console.error(
    `check-package-imports: ${problems.length} problem(s)\n${problems.map((m) => `  ${m}`).join('\n')}`,
  );
  console.error(
    'Add the module to that package.json dependencies (same range as the rest of the repo).',
  );
  process.exit(1);
}
console.log(`ok: no undeclared imports in ${listPackages().length} packages`);

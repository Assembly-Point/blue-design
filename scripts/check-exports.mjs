/**
 * check-exports.mjs: fails when two packages export the same public name
 * Many packages (theme, fuzzy search, toasts and so on) can each implement the same idea, and then an app quietly picks one at random.
 * This script reads every package index.ts, follows the re-exports, and lists any public name exported by more than one package.
 * A baseline file lists the duplicates that existed when the check was added, and the list may only shrink.
 * A new duplicate fails the check, so the fix is to reuse the existing package rather than write a second one.
 * Run node scripts/check-exports.mjs --update only after a duplicate has been removed, to shrink the baseline.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// Duplicates that existed when this check was added. They may only shrink: a name or a package
// that is not listed here fails the check. Fix one, then run `node scripts/check-exports.mjs --update`.
const BASELINE = 'scripts/check-exports.baseline.json';

function resolveFile(from, spec) {
  const base = join(dirname(from), spec);
  for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')])
    if (existsSync(c) && /\.tsx?$/.test(c)) return c;
  return null;
}

/** Public names declared or re-exported by one file, following `export * from`. */
export function namesOf(file, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const src = readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  const names = [];
  for (const m of src.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g))
    for (const part of m[1].split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .pop();
      if (name) names.push(name);
    }
  for (const m of src.matchAll(/export\s+\*\s+from\s+'([^']+)'/g)) {
    const target = m[1].startsWith('.') ? resolveFile(file, m[1]) : null;
    if (target) names.push(...namesOf(target, seen));
  }
  for (const m of src.matchAll(
    /export\s+(?:declare\s+)?(?:const|let|function\*?|class|interface|type|enum|async\s+function)\s+([A-Za-z_$][\w$]*)/g,
  ))
    names.push(m[1]);
  return names;
}

if (process.argv[1]?.endsWith('check-exports.mjs')) {
  const owners = new Map();
  for (const pkg of readdirSync('packages')) {
    const index = join('packages', pkg, 'src', 'index.ts');
    if (!existsSync(index)) continue;
    for (const name of new Set(namesOf(index))) {
      owners.set(name, [...(owners.get(name) ?? []), pkg]);
    }
  }
  const dupes = Object.fromEntries([...owners].filter(([, pkgs]) => pkgs.length > 1));
  if (process.argv.includes('--update')) {
    writeFileSync(
      BASELINE,
      `${JSON.stringify(dupes, null, 2)}
`,
    );
    console.log(`baseline written: ${Object.keys(dupes).length} shared names`);
    process.exit(0);
  }
  const known = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
  const fresh = Object.entries(dupes).filter(([n, pkgs]) =>
    pkgs.some((p) => !known[n]?.includes(p)),
  );
  if (fresh.length) {
    console.error('Public names exported by more than one package (new):');
    for (const [name, pkgs] of fresh) console.error(`  ${name}: ${pkgs.join(', ')}`);
    process.exit(1);
  }
  console.log(
    `ok: ${owners.size} public names; ${Object.keys(dupes).length} older shared names (see ${BASELINE})`,
  );
}

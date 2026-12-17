/**
 * check-i18n.mjs: fails when a package component shows a hard-coded word instead of an i18n key
 * Every text a person reads (JSX text, placeholder, aria-label, title, alt, label) must come from a catalog through t().
 * This script scans the .tsx files under packages/ and apps/ (not tests, demos, variants, showcases or the
 * look-alike library demos in apps/site/src/demos) for those literals.
 * A baseline lists the files that still had literals when the check was added, and the counts may only shrink.
 * A new literal, or a new file with one, fails the check: add a key to the package catalog instead.
 * Run node scripts/check-i18n.mjs --update only after removing literals, to shrink the baseline.
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const BASELINE = 'scripts/check-i18n.baseline.json';
const SKIP =
  /(\.test\.|Gallery|\/demos?\.|\/Demos\.|variants|showcase|stories|catalog\.ts|apps\/site\/src\/demos\/)/i;
const ATTR = /\b(?:placeholder|aria-label|title|alt|label)="[^"{]*[A-Za-zÀ-ÿ]{2}[^"]*"/g;
const TEXT = /(?<![=\-<])>([^<>{}=\n]*[A-Za-zÀ-ÿ]{3,}[^<>{}\n]*)<\//g;
const LINE = /^\s{6,}[A-ZÀ-Ý][A-Za-zÀ-ÿ’' ,.?!…:-]{2,}[^,]$/;
// Each language is always written in its own name.
const OWN_NAME = new Set(['English', 'Français']);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = `${dir}/${name}`;
    if (name === 'node_modules') continue;
    if (statSync(p).isDirectory()) files(p, out);
    else if (p.endsWith('.tsx') && !SKIP.test(p)) out.push(p);
  }
  return out;
}

/** Number of hard-coded user-facing literals in one source text. */
export function countLiterals(src) {
  const code = src
    .split('\n')
    .filter((line) => !line.includes('i18n-ignore'))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  let n = (code.match(ATTR) ?? []).length;
  for (const m of code.matchAll(TEXT)) if (!/^\s*(return|const|=>)/.test(m[1])) n++;
  for (const line of code.split('\n'))
    if (
      LINE.test(line) &&
      !OWN_NAME.has(line.trim()) &&
      !/^\s*(return|case|import|export)\b/.test(line)
    )
      n++;
  return n;
}

const counts = {};
for (const f of [...files('packages'), ...files('apps')]) {
  const n = countLiterals(readFileSync(f, 'utf8'));
  if (n) counts[f.split(String.fromCharCode(92)).join('/')] = n;
}

if (process.argv.includes('--update')) {
  writeFileSync(BASELINE, `${JSON.stringify(counts, null, 2)}\n`);
  console.log(`i18n baseline updated: ${Object.keys(counts).length} files`);
  process.exit(0);
}

const base = JSON.parse(readFileSync(BASELINE, 'utf8'));
const bad = Object.entries(counts).filter(([f, n]) => n > (base[f] ?? 0));
if (bad.length) {
  console.error('hard-coded text (use t() with a catalog key):');
  for (const [f, n] of bad) console.error(`  ${f}: ${n} literal(s), allowed ${base[f] ?? 0}`);
  process.exit(1);
}
const total = Object.values(counts).reduce((a, b) => a + b, 0);
console.log(
  `ok: no new hard-coded text (${total} literals left in ${Object.keys(counts).length} files)`,
);

/**
 * check-tokens.mjs: fails when a file uses a hard-coded colour
 * The design tokens are the single source of colour and spacing, so this script keeps the rest of the code from drifting away from them.
 * It flags hard-coded hex colours in package components, except the few places where the colour is the content (3D scenes, demo data).
 * SKIP lists the folders that are never scanned, such as node_modules, dist and tmp.
 * Run it through npm run check, so a colour slip is caught before the push.
 * When a new legitimate colour is needed, add its path to the allow list rather than disabling the check.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'tmp', '.git', 'test-results']);
// Hex colours are fine where the colour IS the content: 3D scenes, the rainbow canvas outline, demo data.
const HEX_ALLOW = [
  /^packages\/three\/src\//,
  /^packages\/ui\/src\/Outline\.tsx$/,
  /^packages\/data\/src\/(demos|Inspector)\.tsx$/,
];
const files = [];
const walk = (dir) => {
  for (const e of readdirSync(dir)) {
    if (SKIP.has(e)) continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p.replaceAll('\\', '/'));
  }
};
for (const d of ['packages', 'apps', 'site', 'e2e']) walk(d);

const problems = [];
for (const f of files) {
  if (!/\.(ts|tsx|css|html|md)$/.test(f)) continue;
  const lines = readFileSync(f, 'utf8').split('\n');
  if (/^packages\/[^/]+\/src\/[^/]+\.tsx$/.test(f) && !HEX_ALLOW.some((r) => r.test(f))) {
    lines.forEach((line, i) => {
      if (/#[0-9a-fA-F]{3,8}\b/.test(line))
        problems.push(`${f}:${i + 1}: hard-coded hex colour, use a --ap-* token`);
    });
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('ok: tokens (no stray hex colours)');

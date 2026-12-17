// Fails on (1) any --apds-* use outside the deprecated alias block of packages/ui/src/theme.css,
// (2) hard-coded hex colours in packages/*/src/*.tsx outside the allow-list.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'tmp', '.git', 'test-results']);
const ALIAS_FILE = 'packages/ui/src/theme.css';
// Hex colours are fine where the colour IS the content: 3D scenes, the rainbow canvas outline, demo data.
const HEX_ALLOW = [
  /^packages\/three\/src\//,
  /^packages\/ui\/src\/MagicOutline\.tsx$/,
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
  let text = readFileSync(f, 'utf8');
  if (f === ALIAS_FILE) text = text.replace(/\/\* apds-alias:start[\s\S]*?apds-alias:end \*\//, '');
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (line.includes('--apds-'))
      problems.push(`${f}:${i + 1}: --apds-* is deprecated, use --ap-*`);
  });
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
console.log('ok: tokens (no --apds-* outside aliases, no stray hex colours)');

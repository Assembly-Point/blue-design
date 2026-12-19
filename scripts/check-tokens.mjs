/**
 * check-tokens.mjs: fails when a file uses an old token name or a hard-coded colour
 * The design tokens are the single source of colour and spacing, so this script keeps the rest of the code from drifting away from them.
 * It flags any use of the deprecated --apds-* variables outside the alias block of packages/ui/src/theme.css.
 * It also flags hard-coded hex colours in package components, except the few places where the colour is the content (3D scenes, demo data).
 * SKIP lists the folders that are never scanned, such as node_modules, dist and tmp.
 * Run it through npm run check, so a colour slip is caught before the push.
 * When a new legitimate colour is needed, add its path to the allow list rather than disabling the check.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'tmp', '.git', 'test-results']);
const ALIAS_FILE = 'packages/ui/src/theme.css';
// Hex colours are fine where the colour IS the content: 3D scenes, the rainbow canvas outline, demo data.
const HEX_ALLOW = [
  /^packages\/three\/src\//,
  /^packages\/ui\/src\/Outline\.tsx$/,
  // The Card Studio mark is a brand logo: its paint is the content, as the 3D scenes are.
  /^packages\/ui\/src\/SplashMark3D\.tsx$/,
  /^packages\/data\/src\/(demos|Inspector)\.tsx$/,
];
// CSS files where literal colours are the content: the token definitions themselves and the look-alike demos that copy another library.
const CSS_HEX_ALLOW = [
  /^packages\/tokens\/src\//,
  /^apps\/site\/src\/(demos\/[a-z]+-look\.css|shadcn-look\.css)$/,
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
  if (f.endsWith('.css') && /^(packages|apps)\//.test(f) && !CSS_HEX_ALLOW.some((r) => r.test(f))) {
    lines.forEach((line, i) => {
      // A line that declares a custom property IS a token definition. #000 and #fff alone are alpha masks or the pearl shine, never a theme colour.
      if (/^\s*--[\w-]+\s*:/.test(line)) return;
      if (/#[0-9a-fA-F]{3,8}\b/.test(line.replace(/#000\b/g, '')))
        problems.push(`${f}:${i + 1}: hard-coded hex colour in CSS, use a --ap-* token`);
    });
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('ok: tokens (no --apds-* outside aliases, no stray hex colours)');

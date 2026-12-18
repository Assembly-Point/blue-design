/**
 * check-storage.mjs: fails when code touches localStorage or sessionStorage outside the storage adapter
 * Every stored value goes through @blue-design/core storage (registerKey), so export-all and delete-all can find it.
 * A raw `localStorage` or `sessionStorage` anywhere else would be data those buttons silently miss.
 * It scans packages, apps and the worker for the two words in code (comments are ignored).
 * Allowed: the adapter itself, tests and e2e, and the three inline browser snippets that cannot import anything
 * (the first-paint script and its copies in each index.html, and the dev-only stable-mode client).
 * Add to ALLOWED only with a reason, and prefer registerKey() instead.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOTS = ['packages', 'apps', 'worker'];
const SKIP_DIRS = new Set(['node_modules', 'dist', 'tmp', '.vite', 'test-results', 'e2e']);
const EXT = /\.(tsx?|mjs|cjs|js|html)$/;
const TEST = /\.(test|spec)\.[a-z]+$/;

/** Files allowed to name the browser storage, each with the reason. */
export const ALLOWED = {
  'packages/core/src/storage/adapters.ts':
    'the adapter: the one place that touches the browser storage',
  'packages/tokens/src/firstPaint.ts': 'inline <head> script text that must run with no imports',
  'packages/ui/stable-mode.mjs': 'dev-server client snippet injected into the page, never shipped',
};
/** index.html lines holding the first-paint script copy are allowed (a test keeps them equal to firstPaint.ts). */
const FIRST_PAINT_LINE = /data-skin/;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (SKIP_DIRS.has(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.test(f) && !TEST.test(f)) out.push(p);
  }
  return out;
}

function stripComments(text, html) {
  let s = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  if (html) s = s.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  return s.replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
}

/** Lines that use localStorage or sessionStorage where they should not, as "file:line: text". */
export function findRawStorage(roots = ROOTS, base = '.') {
  const problems = [];
  for (const root of roots) {
    const dir = join(base, root);
    try {
      statSync(dir);
    } catch {
      continue;
    }
    for (const file of walk(dir)) {
      const rel = relative(base, file).split(sep).join('/');
      if (ALLOWED[rel]) continue;
      const html = file.endsWith('.html');
      const lines = stripComments(readFileSync(file, 'utf8'), html).split('\n');
      lines.forEach((line, i) => {
        if (!/\b(?:localStorage|sessionStorage)\b/.test(line)) return;
        if (html && FIRST_PAINT_LINE.test(line)) return;
        problems.push(`${rel}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
    }
  }
  return problems;
}

if (process.argv[1]?.endsWith('check-storage.mjs')) {
  const problems = findRawStorage();
  if (problems.length) {
    console.error(
      `storage check failed: use registerKey() from @blue-design/core/storage instead of the browser storage directly:\n${problems.map((p) => `  ${p}`).join('\n')}`,
    );
    process.exit(1);
  }
  console.log('ok: no raw localStorage or sessionStorage outside the storage adapter');
}

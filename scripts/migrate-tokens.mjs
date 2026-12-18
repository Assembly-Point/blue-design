/**
 * migrate-tokens.mjs: a one-off script that renames old --apds-* tokens to the new --ap-* names
 * When the token names changed, many files still used the old ones, and this script rewrites them in place.
 * It maps each old name to its new canonical token, and turns var(--apds-x, fallback) into a plain var(--ap-y), since the new tokens always have a value.
 * The script is idempotent: running it twice changes nothing the second time, so it is safe to repeat.
 * Pass --dry to see what would change without writing, or give paths to limit the scope; by default it covers packages, apps, site and e2e.
 * Keep it for the record of the rename, and delete it once no old token is left in the repository.
 */

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export const MAP = {
  bg: 'bg',
  panel: 'surface',
  line: 'border',
  fg: 'text',
  mute: 'text-muted',
  acc: 'accent',
  'acc-fg': 'accent-text',
  ok: 'ok',
  warn: 'warn',
  bad: 'danger',
  radius: 'radius-md',
  'radius-sm': 'radius-sm',
  ease: 'ease',
  fast: 'dur-fast',
  normal: 'dur',
};
// Same name under the new prefix.
const SAME = /^(chart-|backdrop-|topbar-h|bar$|animation-scale|pearl|outline-angle|glass-alpha)/;

const rename = (name) => (name in MAP ? MAP[name] : SAME.test(name) ? name : null);

// Older unprefixed --ap-* names that never existed in @blue-design/tokens (builder keeps its own scheme).
const OLD_RE = /--ap-(acc-fg|panel|line|fg|mute|acc|bad|radius|fast|normal)(?![a-z0-9-])/;

/** Replaces every var(--apds-x[, fallback]) and bare --apds-x in `text`. */
export function migrate(text) {
  // A literal colour as fallback of a token duplicates the palette: drop it.
  return legacy(apds(text)).replace(/var\((--ap-[a-z0-9-]+),\s*#[0-9a-fA-F]{3,8}\)/g, 'var($1)');
}

/** var(--ap-panel, var(--ap-surface)) and similar -> var(--ap-surface). */
function legacy(text) {
  const open = new RegExp(String.raw`var\(${OLD_RE.source}`);
  let out = '';
  let i = 0;
  for (;;) {
    const m = open.exec(text.slice(i));
    if (!m) break;
    const at = i + m.index;
    out += text.slice(i, at);
    const [end, name] = closeVar(text, at);
    out += `var(${name})`;
    i = end;
  }
  out += text.slice(i);
  return out.replace(new RegExp(OLD_RE.source, 'g'), (_m, n) => `--ap-${MAP[n]}`);
}

/** Index after the matching ")" of the var( at `at`, and its first argument. */
function closeVar(text, at) {
  let depth = 0;
  let j = at + 3;
  for (; j < text.length; j++) {
    if (text[j] === '(') depth++;
    else if (text[j] === ')' && --depth === 0) break;
  }
  const inner = text.slice(at + 4, j);
  let comma = -1;
  depth = 0;
  for (let k = 0; k < inner.length; k++) {
    if (inner[k] === '(') depth++;
    else if (inner[k] === ')') depth--;
    else if (inner[k] === ',' && depth === 0) {
      comma = k;
      break;
    }
  }
  return [j + 1, (comma < 0 ? inner : inner.slice(0, comma)).trim()];
}

function apds(text) {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const at = text.indexOf('var(--apds-', i);
    if (at < 0) break;
    out += text.slice(i, at);
    const [end, name] = closeVar(text, at);
    out += `var(${name})`;
    i = end;
  }
  out += text.slice(i);
  return out.replace(/--apds-([a-z0-9-]+)/g, (m, n) => {
    const to = rename(n);
    return to ? `--ap-${to}` : m;
  });
}

const SKIP_DIRS = new Set(['node_modules', 'dist', 'tmp', '.git', 'test-results']);
const EXT = /\.(ts|tsx|css|html|md|mjs)$/;
// Hand-migrated or intentionally holding the alias block.
const SKIP_FILES = new Set([
  'apps/builder/', // own palette for designed pages: keys still use the older short names
  'scripts/migrate-tokens.mjs',
  'scripts/check-tokens.mjs',
  'packages/ui/src/theme.css',
  'packages/commands/src/tokens.ts',
  'packages/three/src/tokens.ts',
]);

function* walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(e)) yield* walk(p);
    } else if (EXT.test(e)) yield p;
  }
}

if (process.argv[1]?.endsWith('migrate-tokens.mjs')) {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const roots = args.filter((a) => !a.startsWith('--'));
  let changed = 0;
  for (const root of roots.length ? roots : ['packages', 'apps', 'site', 'e2e']) {
    for (const f of walk(root)) {
      const rel = relative('.', f).replaceAll('\\', '/');
      if ([...SKIP_FILES].some((k) => rel === k || (k.endsWith('/') && rel.startsWith(k))))
        continue;
      const src = readFileSync(f, 'utf8');

      const next = migrate(src);
      if (next === src) continue;
      changed++;
      console.log(`${dry ? 'would change' : 'migrated'} ${f}`);
      if (!dry) writeFileSync(f, next);
    }
  }
  console.log(`${changed} file(s)`);
}

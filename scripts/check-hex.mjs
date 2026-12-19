// Ratchet on hard-coded hex colours. Counts #rgb/#rrggbb literals in shipped source (packages and apps),
// excluding token definitions, tests, demos and galleries. The count may go down, never up: when it
// drops, lower scripts/hex-baseline.json in the same commit. Use --write to record the current count.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const baselinePath = join(root, 'scripts', 'hex-baseline.json');
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const EXTENSIONS = new Set(['.ts', '.tsx', '.css']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'demos', 'gallery', 'demo']);
const SKIP_FILE = /(\.test\.|\.spec\.|\/tokens\/src\/|skins\.css$|tokens\.css$)/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) yield* walk(full);
    } else if (EXTENSIONS.has(name.slice(name.lastIndexOf('.')))) {
      yield full;
    }
  }
}

function countFiles() {
  const perFile = {};
  for (const area of ['packages', 'apps']) {
    const base = join(root, area);
    try {
      statSync(base);
    } catch {
      continue;
    }
    for (const file of walk(base)) {
      const rel = relative(root, file).split(sep).join('/');
      if (!rel.includes('/src/') || SKIP_FILE.test(`/${rel}`)) continue;
      const hits = readFileSync(file, 'utf8').match(HEX)?.length ?? 0;
      if (hits > 0) perFile[rel] = hits;
    }
  }
  return perFile;
}

const perFile = countFiles();
const total = Object.values(perFile).reduce((sum, n) => sum + n, 0);

if (process.argv.includes('--write')) {
  writeFileSync(baselinePath, `${JSON.stringify({ total }, null, 2)}\n`);
  console.log(`Recorded hex baseline: ${total}`);
  process.exit(0);
}

const { total: allowed } = JSON.parse(readFileSync(baselinePath, 'utf8'));
if (total > allowed) {
  console.error(
    `Hard-coded hex colours rose from ${allowed} to ${total}. Use an --ap-* token instead.`,
  );
  const worst = Object.entries(perFile)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  for (const [file, n] of worst) console.error(`  ${n}  ${file}`);
  process.exit(1);
}
if (total < allowed) {
  console.log(
    `Hex colours down to ${total} (baseline ${allowed}). Run: node scripts/check-hex.mjs --write`,
  );
} else {
  console.log(`Hex colours: ${total} (at baseline).`);
}

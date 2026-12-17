// Fails when the roadmap JSON is invalid or a page is missing.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const r = JSON.parse(readFileSync('site/roadmap.json', 'utf8'));
const bad = r.items.filter((i) => !['done', 'doing', 'next', 'later'].includes(i.s));
if (bad.length) {
  console.error(
    'bad status:',
    bad.map((b) => b.t),
  );
  process.exit(1);
}
for (const f of ['site/index.html', 'site/404.html'])
  if (!existsSync(f)) {
    console.error('missing', f);
    process.exit(1);
  }
console.log(`ok: ${r.items.length} roadmap items`);

// One token namespace, and no public name owned by two packages.
for (const script of ['scripts/check-tokens.mjs', 'scripts/check-exports.mjs']) {
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

/**
 * check.mjs: fails the build when the roadmap file is wrong or a page is missing
 * This is a quick gatekeeper that runs in npm run check, so bad content never reaches the live site.
 * It reads site/roadmap.json and rejects any item whose status is not done, doing, next or later.
 * It then checks that site/index.html and site/404.html exist, so a missing page is caught before deploy.
 * After those checks it runs the token and export checks (check-tokens.mjs and check-exports.mjs).
 * Add a new status or a new required page here and in the roadmap data at the same time.
 */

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
for (const script of [
  'scripts/check-packages.mjs',
  'scripts/check-package-imports.mjs',
  'scripts/check-tokens.mjs',
  'scripts/check-exports.mjs',
  'scripts/check-storage.mjs',
  'scripts/check-footer.mjs',
  'scripts/check-requirements.mjs',
  'scripts/check-i18n.mjs',
  'scripts/check-button-icons.mjs',
  'scripts/check-theme-classes.mjs',
  'scripts/check-press-states.mjs',
]) {
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

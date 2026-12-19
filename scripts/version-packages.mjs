/**
 * version-packages.mjs: gives every @blue-design package the repo's version and real ranges.
 *
 * Context: all packages are released together, so they share one version (the root
 * package.json) and depend on each other as ^<that version>, never "*". Third-party peers that
 * were "*" get the range this repo is tested on (PEER_RANGES in packages-lib.mjs).
 * Usage: node scripts/version-packages.mjs [x.y.z]   (with a version, the root is bumped too)
 * Afterwards run `npm install` so package-lock.json follows.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { listPackages, pinned, ROOT, rootVersion } from './packages-lib.mjs';

const next = process.argv[2];
if (next) {
  if (!/^\d+\.\d+\.\d+$/.test(next)) {
    console.error(`version-packages: "${next}" is not x.y.z`);
    process.exit(1);
  }
  const rootPath = join(ROOT, 'package.json');
  const root = JSON.parse(readFileSync(rootPath, 'utf8'));
  root.version = next;
  writeFileSync(rootPath, `${JSON.stringify(root, null, 2)}\n`);
}
const version = rootVersion();
let changed = 0;
for (const p of listPackages()) {
  const out = pinned(p.json, version);
  if (JSON.stringify(out) !== JSON.stringify(p.json)) {
    writeFileSync(p.path, `${JSON.stringify(out, null, 2)}\n`);
    changed += 1;
  }
}
console.log(`version-packages: ${changed} package.json file(s) updated to ${version}`);

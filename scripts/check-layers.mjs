/**
 * check-layers.mjs: fails when a package depends on a package in the same or a higher layer
 * Each @blue-design package has a layer number (see docs/ARCHITECTURE.md). A package may only import from lower layers.
 * It reads the @blue-design dependencies in each package.json and every `@blue-design/...` import in the package source.
 * A new package must be given a layer here, so nobody adds one without deciding where it sits.
 * Apps and the Worker are above every package and are not checked.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const LAYERS = {
  // core holds the storage layer every package writes through, so it sits under all of them.
  core: -2,
  // The Zod contract of the system API, shared by the Worker and system-client; it imports no package.
  'system-schemas': -2,
  tokens: 0,
  variants: 0,
  // i18n reads the storage layer for the saved language and sits under tokens, which use it for their text.
  i18n: -1,
  ui: 1,
  specs: 1,
  'system-client': 1,
  meta: 1,
  commands: 2,
  data: 3,
  audio: 2,
  systems: 2,
  feedback: 3,
  automations: 4,
  adaptive: 4,
  charts: 5,
  three: 5,
  shell: 5,
};

function sources(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (f === 'node_modules') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (/\.(tsx?|mjs)$/.test(f)) out.push(p);
  }
  return out;
}

/** Layer violations as readable lines; empty when the packages respect the layers. */
export function findViolations(root = 'packages') {
  const problems = [];
  for (const pkg of readdirSync(root)) {
    if (!statSync(join(root, pkg)).isDirectory()) continue;
    const layer = LAYERS[pkg];
    if (layer === undefined) {
      problems.push(`${pkg}: no layer assigned in scripts/check-layers.mjs`);
      continue;
    }
    const uses = new Map();
    const pj = JSON.parse(readFileSync(join(root, pkg, 'package.json'), 'utf8'));
    for (const d of Object.keys({ ...pj.dependencies, ...pj.peerDependencies }))
      if (d.startsWith('@blue-design/')) uses.set(d.slice('@blue-design/'.length), 'package.json');
    for (const file of sources(join(root, pkg)))
      for (const m of readFileSync(file, 'utf8').matchAll(/from\s+'@blue-design\/([a-z0-9-]+)/g))
        if (!uses.has(m[1])) uses.set(m[1], file);
    for (const [dep, where] of uses) {
      if (dep === pkg) continue;
      const depLayer = LAYERS[dep];
      if (depLayer === undefined)
        problems.push(`${pkg}: imports ${dep}, which has no layer (${where})`);
      else if (depLayer >= layer)
        problems.push(`${pkg} (layer ${layer}) imports ${dep} (layer ${depLayer}) in ${where}`);
    }
  }
  return problems;
}

if (process.argv[1]?.endsWith('check-layers.mjs')) {
  const problems = findViolations();
  if (problems.length) {
    console.error(`layer check failed:\n${problems.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`ok: ${Object.keys(LAYERS).length} packages respect their layers`);
}

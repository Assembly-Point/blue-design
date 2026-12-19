/**
 * check-packages.mjs: fails when the package version contract is broken.
 *
 * Context: other apps pin @blue-design/* by version, so the packages must carry one shared
 * version and honest ranges. Rules: every package has the root version; no dependency or peer is
 * "*"; internal dependencies are ^<version>. Fix with `node scripts/version-packages.mjs`.
 * Usage: node scripts/check-packages.mjs
 */
import { listPackages, pinned, rootVersion } from './packages-lib.mjs';

const version = rootVersion();
const problems = [];
for (const p of listPackages()) {
  const want = pinned(p.json, version);
  if (p.json.version !== version)
    problems.push(`${p.json.name}: version ${p.json.version}, expected ${version}`);
  for (const field of ['dependencies', 'peerDependencies', 'devDependencies']) {
    for (const [name, range] of Object.entries(p.json[field] ?? {})) {
      if (range === '*') problems.push(`${p.json.name}: ${field}.${name} is "*"`);
      else if (want[field]?.[name] !== range)
        problems.push(
          `${p.json.name}: ${field}.${name} is ${range}, expected ${want[field][name]}`,
        );
    }
  }
}
if (problems.length) {
  console.error(
    `check-packages: ${problems.length} problem(s)\n${problems.map((m) => `  ${m}`).join('\n')}`,
  );
  console.error('Run: node scripts/version-packages.mjs');
  process.exit(1);
}
console.log(`ok: ${listPackages().length} packages at ${version}, no "*" ranges`);

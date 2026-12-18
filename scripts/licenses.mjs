/**
 * licenses.mjs: writes the licences of every installed dependency to a JSON file for /about/licenses.
 *
 * Where it lives: scripts/, called by build.mjs after the site build (dist/design/licenses.json).
 * Problem: the licences page must list the real third-party notices, never a list typed by hand.
 * What it does: reads node_modules/<name>/package.json (and @scope/<name>) and keeps name, version
 * license and the one-line description. Workspace links (symlinks such as @blue-design/ui) are skipped: they are this project.
 * Gotcha: reads only what is installed, so run it after npm ci. A package with no license field
 * is listed as "UNKNOWN" instead of being dropped, so the gap is visible.
 */
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The license field comes as a string, an object, or a legacy array of objects. */
export function normaliseLicense(raw) {
  if (typeof raw === 'string') return raw.trim() || 'UNKNOWN';
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && typeof raw.type === 'string') {
    return raw.type.trim() || 'UNKNOWN';
  }
  if (Array.isArray(raw)) {
    const types = raw.map((r) => normaliseLicense(r)).filter((x) => x !== 'UNKNOWN');
    return types.length ? [...new Set(types)].join(' OR ') : 'UNKNOWN';
  }
  return 'UNKNOWN';
}

function readPackageDirs(nodeModules) {
  const dirs = [];
  for (const entry of readdirSync(nodeModules)) {
    if (entry.startsWith('.')) continue;
    const full = join(nodeModules, entry);
    if (entry.startsWith('@')) {
      for (const sub of readdirSync(full)) dirs.push(join(full, sub));
    } else {
      dirs.push(full);
    }
  }
  return dirs.filter((d) => !lstatSync(d).isSymbolicLink());
}

/**
 * Collects { name, version, license, description } for every installed package, sorted by name.
 * A package without a description gets an empty string, so the column stays aligned.
 * @param {string} nodeModules path to node_modules
 */
export function collectLicenses(nodeModules = 'node_modules') {
  const seen = new Map();
  for (const dir of readPackageDirs(nodeModules)) {
    let pkg;
    try {
      pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    } catch {
      continue;
    }
    if (!pkg.name || !pkg.version) continue;
    const key = `${pkg.name}@${pkg.version}`;
    if (!seen.has(key)) {
      seen.set(key, {
        name: pkg.name,
        version: pkg.version,
        license: normaliseLicense(pkg.license ?? pkg.licenses),
        description: typeof pkg.description === 'string' ? pkg.description.trim() : '',
      });
    }
  }
  return [...seen.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );
}

/**
 * Writes the licences file the site reads.
 * @param {string} outPath e.g. dist/design/licenses.json
 */
export function writeLicenses(outPath, nodeModules = 'node_modules') {
  const packages = collectLicenses(nodeModules);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(
    outPath,
    JSON.stringify(
      { generated: new Date().toISOString(), count: packages.length, packages },
      null,
      2,
    ),
  );
  return packages.length;
}

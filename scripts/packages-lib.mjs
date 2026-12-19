/**
 * packages-lib.mjs: the one place that lists the @blue-design workspace packages.
 *
 * Context: the version contract (scripts/version-packages.mjs, scripts/check-packages.mjs), the
 * build (scripts/build-packages.mjs) and the size check (scripts/check-package-size.mjs) all need
 * the same list and the same rules, so they import it from here instead of each re-reading the
 * folders. Pure helpers only; nothing here writes a file.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = process.cwd();
export const PACKAGES_DIR = join(ROOT, 'packages');

/** Ranges for third-party peers that were "*": the React line this repo is built and tested on. */
export const PEER_RANGES = {
  react: '^19.0.0',
  'react-dom': '^19.0.0',
  three: '^0.187.0',
  '@react-three/fiber': '^9.0.0',
  '@react-three/drei': '^10.0.0',
};

/** Every package folder with its parsed manifest. */
export function listPackages() {
  return readdirSync(PACKAGES_DIR)
    .filter((n) => existsSync(join(PACKAGES_DIR, n, 'package.json')))
    .sort()
    .map((dir) => {
      const path = join(PACKAGES_DIR, dir, 'package.json');
      return {
        dir,
        root: join(PACKAGES_DIR, dir),
        path,
        json: JSON.parse(readFileSync(path, 'utf8')),
      };
    });
}

/** The version every package shares: the root package.json is the single source. */
export function rootVersion() {
  return JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
}

export const isInternal = (name) => name.startsWith('@blue-design/');

/** The range an internal dependency must use for a given release. */
export const internalRange = (version) => `^${version}`;

/** The manifest this package should have for `version`: shared version, no "*" pins. */
export function pinned(json, version) {
  const out = { ...json, version };
  for (const field of ['dependencies', 'peerDependencies', 'devDependencies']) {
    if (!json[field]) continue;
    out[field] = Object.fromEntries(
      Object.entries(json[field]).map(([name, range]) => {
        if (isInternal(name)) return [name, internalRange(version)];
        if (range === '*' && PEER_RANGES[name]) return [name, PEER_RANGES[name]];
        return [name, range];
      }),
    );
  }
  return out;
}

/**
 * Packages that cannot be built yet, with the reason. system-client reaches into worker/ for its
 * schemas, so its declarations would point outside the package. Move the schemas into a package
 * (core/schemas) and delete the entry.
 */
export const NOT_BUILDABLE = {
  'system-client': 'imports ../../../worker/src/lib/system/schemas (outside the package)',
};

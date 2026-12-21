/**
 * build-packages.mjs: builds every @blue-design package into packages/<name>/dist.
 *
 * Context: in this repo the packages export TypeScript source, which is what the apps and the
 * submodule consumers compile. A package that is published (or consumed by a non-Vite app) needs
 * plain ESM and type declarations instead. This script produces both and writes dist/package.json
 * with `exports` pointing at them, so `npm pack packages/<name>/dist` gives a releasable tarball.
 * The source manifests stay private and keep pointing at src, so nothing here changes how the
 * workspace resolves. dist/ is gitignored.
 * Output per package: ESM (esbuild, one bundle per entry, shared code split, dependencies left
 * external), .d.ts (tsc), copied css/mjs assets, and package.json.
 * Usage: node scripts/build-packages.mjs [name ...]   (default: all)
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { build } from 'esbuild';
import { listPackages, NOT_BUILDABLE, ROOT } from './packages-lib.mjs';

const only = new Set(process.argv.slice(2));
const packages = listPackages().filter(
  (p) => !NOT_BUILDABLE[p.dir] && (only.size === 0 || only.has(p.dir) || only.has(p.json.name)),
);
for (const [dir, why] of Object.entries(NOT_BUILDABLE)) console.log(`skipped ${dir}: ${why}`);
const isCode = (f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.d.ts');
const jsPath = (f) => f.replace(/\.(ts|tsx)$/, '.js');
const dtsPath = (f) => f.replace(/\.(ts|tsx)$/, '.d.ts');

/** Flattens an exports value to the file paths it names. */
function targets(value) {
  if (typeof value === 'string') return [value];
  return Object.values(value ?? {}).flatMap(targets);
}

/** The css files a css file pulls in with a relative @import, and the ones those pull in, as paths from the package root. */
function importedCss(root, file) {
  if (!file.endsWith('.css') || !existsSync(join(root, file))) return [];
  return [
    ...readFileSync(join(root, file), 'utf8').matchAll(/^@import\s+["'](\.[^"']+)["']/gm),
  ].flatMap(([, to]) => {
    const path = join(dirname(file), to);
    return [path, ...importedCss(root, path)];
  });
}

// 1. Declarations for all packages in one tsc run, so cross-package types resolve once.
const tmp = join(ROOT, 'tmp', 'package-types');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const tsconfig = join(ROOT, 'tmp', 'tsconfig.packages.json');
writeFileSync(
  tsconfig,
  JSON.stringify({
    extends: '../tsconfig.json',
    compilerOptions: {
      noEmit: false,
      declaration: true,
      emitDeclarationOnly: true,
      rootDir: '../packages',
      outDir: './package-types',
      allowImportingTsExtensions: true,
      composite: false,
    },
    include: ['../packages/*/src', '../packages/*/*.d.mts', '../packages/*/*.d.ts'],
    exclude: [
      '../packages/*/src/**/*.test.ts',
      '../packages/*/src/**/*.test.tsx',
      '../node_modules',
    ],
  }),
);
const tsc = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', tsconfig], {
  stdio: 'inherit',
});
if (tsc.status !== 0) {
  console.error('build-packages: declaration emit failed');
  process.exit(tsc.status ?? 1);
}

// 2. JS, assets and manifest per package.
for (const p of packages) {
  const dist = join(p.root, 'dist');
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });
  const entries = new Set();
  const assets = new Set();
  const exportsOut = {};
  for (const [key, value] of Object.entries(p.json.exports ?? {})) {
    const file = typeof value === 'string' ? value : targets(value)[0];
    if (!file) continue;
    if (isCode(file)) {
      entries.add(file);
      exportsOut[key] = { types: dtsPath(file), default: jsPath(file) };
    } else {
      assets.add(file);
      exportsOut[key] = file;
    }
  }
  // theme.css imports spinners.css and skeleton.css, which are not exports: without them the package does not build.
  for (const a of [...assets]) for (const css of importedCss(p.root, a)) assets.add(css);
  if (entries.size) {
    await build({
      entryPoints: [...entries].map((e) => join(p.root, e)),
      outdir: dist,
      outbase: p.root,
      bundle: true,
      splitting: true,
      format: 'esm',
      target: 'es2022',
      jsx: 'automatic',
      packages: 'external',
      // tsconfig.base.json maps @blue-design/* to sibling sources; without this esbuild would bundle them in.
      external: ['@blue-design/*'],
      sourcemap: false,
      logLevel: 'warning',
      // Assets other than css that source imports (fonts, images) are copied next to the chunk.
      loader: { '.svg': 'file', '.png': 'file', '.woff2': 'file' },
    });
  }
  // esbuild gathers the css that components import into <entry>.css and drops the import. Put it back, so an app
  // gets the same styles (the splash screen's) from the package as from the source.
  for (const e of entries) {
    const js = join(dist, jsPath(e));
    const css = js.replace(/\.js$/, '.css');
    if (existsSync(css))
      writeFileSync(js, `import './${basename(css)}';\n${readFileSync(js, 'utf8')}`);
  }
  for (const a of assets) {
    const from = join(p.root, a);
    if (!existsSync(from)) continue;
    mkdirSync(dirname(join(dist, a)), { recursive: true });
    cpSync(from, join(dist, a));
    // A .mjs helper may have a sibling .d.mts.
    const d = from.replace(/\.mjs$/, '.d.mts');
    if (d !== from && existsSync(d)) cpSync(d, join(dist, relative(p.root, d)));
  }
  for (const a of assets)
    for (const css of importedCss(p.root, a))
      if (!existsSync(join(dist, css)))
        throw new Error(`${p.json.name}: ${a} imports ${css}, which is not in dist`);
  const dtsDir = join(tmp, p.dir);
  if (existsSync(dtsDir)) cpSync(dtsDir, dist, { recursive: true });
  const { private: _private, scripts: _scripts, ...manifest } = p.json;
  manifest.exports = exportsOut;
  manifest.files = ['**/*'];
  // Registry metadata the source manifests do not carry. UNLICENSED because no open-source licence
  // has been chosen yet; change it here, once, when that decision is made.
  manifest.license = 'UNLICENSED';
  manifest.repository = {
    type: 'git',
    url: 'git+https://github.com/Assembly-Point/apds.git',
    directory: `packages/${p.dir}`,
  };
  manifest.homepage = 'https://alderoberge.com/design';
  manifest.publishConfig = { access: 'restricted' };
  writeFileSync(join(dist, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`built ${p.json.name} (${entries.size} entries, ${assets.size} assets)`);
}
rmSync(join(ROOT, 'tmp'), { recursive: true, force: true });

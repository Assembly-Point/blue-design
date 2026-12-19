/**
 * build.mjs: builds the one app (docs and live demos) and the builder into dist, then stamps the version
 * This script produces the folder the Worker serves: the site, which holds the docs and the demos, goes to dist/design.
 * The order matters: the site build empties dist/design, so the builder is built afterwards and added on top.
 * It reads the routes from routes.mjs so the static pages match the app's URLs.
 * At the end it writes dist/design/version.json, the file the version display reads.
 * Run it through npm run build, which the deploy and the Playwright tests both rely on.
 */

import { execSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { build, createServer } from 'vite';
import { writeBlogFeed } from './blog-feed.mjs';
import { latestChangelogNotes } from './changelog-notes.mjs';
import { writeLicenses } from './licenses.mjs';
import { REDIRECTS, ROUTES } from './routes.mjs';
import { seoFiles } from './seo-files.mjs';
import { writeSharePages } from './share-pages.mjs';
import { buildServiceWorker, cacheNameFor, listPrecacheAssets } from './sw-generator.mjs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/design', { recursive: true });

// Order matters: the site build empties dist/design, the builder build adds dist/design/builder.
for (const app of ['site', 'builder']) {
  await build({ root: `apps/${app}`, configFile: `apps/${app}/vite.config.ts`, logLevel: 'warn' });
}

// The component catalogue is generated from the specs in @blue-design/specs (never hand-written).
// The variant ids come from the same catalogue, so every variant gets a preview page (demo/variant/<id>).
let variantIds = [];
{
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  const { componentsManifest } = await vite.ssrLoadModule('/packages/specs/src/manifest.ts');
  writeFileSync('dist/design/components.json', JSON.stringify(componentsManifest, null, 2));
  const { collectVariants, previewId } = await vite.ssrLoadModule(
    '/packages/variants/src/index.ts',
  );
  const all = collectVariants();
  variantIds = all.map((v) => previewId(v, all));
  await vite.close();
}

// The roadmap has one source of truth: site/roadmap.json.
copyFileSync('site/roadmap.json', 'dist/design/roadmap.json');
if (existsSync('site/404.html')) copyFileSync('site/404.html', 'dist/design/404.html');
// Playwright JSON report, when CI ran the e2e suite, so /tests can summarise it.
if (existsSync('playwright-report/results.json'))
  copyFileSync('playwright-report/results.json', 'dist/design/playwright-report.json');

// Real paths without #: write one index.html per known route so the host serves them with 200,
// and anything else falls to 404.html with a real 404 status.
for (const [base, routes] of Object.entries(ROUTES)) {
  const index = `dist${base}/index.html`;
  if (!existsSync(index)) continue;
  for (const r of routes) {
    mkdirSync(`dist${base}/${r}`, { recursive: true });
    copyFileSync(index, `dist${base}/${r}/index.html`);
  }
}

// One preview page per catalog variant: the host has no rewrite rules, so each id needs its own folder.
for (const id of new Set(variantIds)) {
  if (!/^[a-z0-9-]+$/i.test(id)) {
    console.warn(`[build] skipped variant preview with unsafe id: ${id}`);
    continue;
  }
  mkdirSync(`dist/design/demo/variant/${id}`, { recursive: true });
  copyFileSync('dist/design/index.html', `dist/design/demo/variant/${id}/index.html`);
}

// Each page gets its own og:/twitter: tags and share card (share-pages.mjs), after the page files exist.
await writeSharePages(ROUTES);

// The blog's RSS feed for readers who follow by feed reader (the site posts are the source).
await writeBlogFeed('dist/design/blog');

// sitemap.xml and robots.txt for every app base, built from the same route list.
for (const f of seoFiles(ROUTES)) {
  writeFileSync(f.path, f.content);
}

const redirects = REDIRECTS.map(([from, to]) => `${from} ${to} 301`);
// Security headers for the static apps (the Worker adds its own on /design/api). CSP starts in report-only mode.
if (existsSync('site/_headers')) copyFileSync('site/_headers', 'dist/_headers');
writeFileSync('dist/_redirects', `${redirects.join('\n')}\n`);

let sha = 'dev';
try {
  sha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .trim();
} catch {}
// The newest changelog lines ride along in version.json, so the "new version is ready" banner can
// say what is new (English and French; the app picks one).
const notes = existsSync('CHANGELOG.md')
  ? latestChangelogNotes(readFileSync('CHANGELOG.md', 'utf8'), 4)
  : { en: [], fr: [] };
const v = { sha, built: new Date().toISOString(), notes: notes.en, notesFr: notes.fr };
writeFileSync('dist/design/version.json', JSON.stringify(v));

// Offline service worker: precaches the built shell and is named after this build (sw-generator.mjs).
{
  const files = readdirSync('dist/design', { recursive: true }).map((f) => f.replaceAll('\\', '/'));
  const assets = listPrecacheAssets(files);
  writeFileSync('dist/design/sw.js', buildServiceWorker({ assets, cacheName: cacheNameFor(sha) }));
}

// Third-party licences, read from the installed packages, for /about/licenses.
writeLicenses('dist/design/licenses.json');
console.log(`built ${v.sha} at ${v.built}`);

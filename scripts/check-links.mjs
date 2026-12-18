/**
 * check-links.mjs: crawls a running site and lists dead links.
 *
 * Where it lives: scripts/, run by hand against a dev server or a local preview of dist.
 * Problem: a link to a page that does not exist (a missing route, a path without the /design base) only
 * shows when someone clicks it. This follows every internal link from a few start pages and reports the
 * ones that land on the not-found page, leave /design, or point at an empty "#".
 * Usage: CHECK_LINKS_BASE=http://127.0.0.1:5199 node scripts/check-links.mjs   (start `npm run dev` first)
 * CHECK_LINKS_CHROMIUM sets the browser binary when Playwright's own download is missing.
 * Exits 1 when it finds a dead link. /design/api and /design/builder are other servers, so they are not followed.
 * Gotcha: RSS and sitemap files are written by the build, so they show as dead on a dev server; use a built preview for those.
 */
import { chromium } from 'playwright';

const ORIGIN = process.env.CHECK_LINKS_BASE ?? 'http://127.0.0.1:5199';
const START = [
  '/design/',
  '/design/section/design',
  '/design/urls',
  '/design/roadmap',
  '/design/blog',
];
const SKIP = /^\/design\/(api|builder)(\/|$)/;
const NOT_FOUND = /does not exist|n.existe pas/i;

const browser = await chromium.launch({
  executablePath: process.env.CHECK_LINKS_CHROMIUM || undefined,
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
// Skip the first-visit tour so it does not cover the page.
await ctx.addInitScript(() => {
  localStorage.setItem('apds.onboarding.v1', JSON.stringify({ done: true }));
  sessionStorage.setItem('apds.onboarding.shown', '1');
});
const page = await ctx.newPage();

const seen = new Set();
const from = new Map(START.map((p) => [p, ['start']]));
const queue = [...START];
const dead = [];

while (queue.length) {
  const path = queue.shift();
  if (seen.has(path) || SKIP.test(path)) continue;
  seen.add(path);
  try {
    await page.goto(ORIGIN + path, { waitUntil: 'networkidle', timeout: 20000 });
  } catch {
    dead.push([path, 'timeout', from.get(path)]);
    continue;
  }
  const info = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent ?? '',
    path: location.pathname,
    links: [...document.querySelectorAll('a[href]')].map((a) => ({
      href: a.getAttribute('href') ?? '',
      text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40),
    })),
  }));
  if (NOT_FOUND.test(info.h1)) dead.push([path, 'not-found page', from.get(path)]);
  for (const { href, text } of info.links) {
    if (/^(mailto:|tel:|javascript:)/.test(href)) continue;
    if (href === '#' || href === '') {
      dead.push([path, `empty link "${text}"`, [path]]);
      continue;
    }
    let url;
    try {
      url = new URL(href, ORIGIN + info.path);
    } catch {
      continue;
    }
    if (url.origin !== ORIGIN) continue; // external sites are not checked here
    const next = url.pathname.replace(/\/+$/, '') || '/';
    if (!next.startsWith('/design')) {
      dead.push([next, `link leaves /design ("${text}")`, [path]]);
      continue;
    }
    from.set(next, [...(from.get(next) ?? []), `${path} ("${text}")`]);
    if (!seen.has(next)) queue.push(next);
  }
}
await browser.close();

console.log(`Checked ${seen.size} pages.`);
for (const [path, why, where] of dead) {
  console.log(`DEAD ${path}: ${why}; from ${[...new Set(where)].slice(0, 3).join('; ')}`);
}
if (dead.length === 0) console.log('No dead links.');
process.exit(dead.length > 0 ? 1 : 0);

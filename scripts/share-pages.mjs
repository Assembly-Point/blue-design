/**
 * share-pages.mjs: gives every static page its own link-preview tags and its own 1200 x 630 share card.
 * build.mjs calls writeSharePages after it writes one index.html per route, so each page file is rewritten here.
 * The head tags come from buildMeta and the card from renderPoster through svgToPng, both in packages/meta/src,
 * loaded through Vite so the TypeScript sources run as they do in the app.
 * The cards use the Blue Design colours (BERRY_CARD_COLORS), so a pasted link looks like the product.
 * The old head tags of the page (title, description, canonical, og:*, twitter:*) are removed first, so the
 * page carries exactly one set. Cards go to dist/<base>/og/<slug>.png, the URL the tags point to.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const wasm = readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm'));
const fonts = [400, 700, 800].map(
  (w) =>
    new Uint8Array(readFileSync(new URL(`../packages/meta/fonts/Inter-${w}.ttf`, import.meta.url))),
);

/** The head tags the static build already wrote, which buildMeta replaces. */
// Every tag kind buildMeta writes is listed, so a page never ends up with two (for example two
// theme-color pairs or two JSON-LD blocks).
const OLD_HEAD_TAGS =
  /<title>[\s\S]*?<\/title>\s*|<meta\s+(?:name|property)="(?:description|robots|theme-color|color-scheme|application-name|mobile-web-app-capable|apple-mobile-web-app-[^"]*|msapplication-[^"]*|og:[^"]*|twitter:[^"]*)"[^>]*>\s*|<link\s+rel="(?:canonical|icon|mask-icon|apple-touch-icon|manifest)"[^>]*>\s*|<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/g;

/** Returns the page HTML with its share tags replaced by `tags` (already turned into HTML strings). */
export function withShareHead(html, tags) {
  const clean = html.replace(OLD_HEAD_TAGS, '');
  return clean.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
}

/** Writes the tags and the card of every route in `routes` (the ROUTES map: base to page list). */
export async function writeSharePages(routes, distRoot = 'dist') {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const { buildMeta } = await vite.ssrLoadModule('/packages/meta/src/build.ts');
    const { tagToHtml } = await vite.ssrLoadModule('/packages/meta/src/html.ts');
    const { pageMeta, pageCardText, shareSlug, webManifest, SHARE_APP, BERRY_CARD_COLORS } =
      await vite.ssrLoadModule('/packages/meta/src/share-pages.ts');
    const { renderPoster } = await vite.ssrLoadModule('/packages/meta/src/card.ts');
    const { svgToPng } = await vite.ssrLoadModule('/packages/meta/src/render.ts');
    for (const [base, pages] of Object.entries(routes)) {
      if (existsSync(`${distRoot}${base}/index.html`)) {
        writeFileSync(`${distRoot}${base}/manifest.webmanifest`, webManifest(base));
      }
      for (const route of ['', ...pages]) {
        const dir = route ? `${distRoot}${base}/${route}` : `${distRoot}${base}`;
        const file = `${dir}/index.html`;
        if (!existsSync(file)) continue;
        const tags = buildMeta(pageMeta(base, route)).map(tagToHtml);
        writeFileSync(file, withShareHead(readFileSync(file, 'utf8'), tags));
        const svg = renderPoster({
          ...pageCardText(route, 'fr', base),
          app: SHARE_APP,
          colors: BERRY_CARD_COLORS,
        });
        mkdirSync(`${distRoot}${base}/og`, { recursive: true });
        writeFileSync(
          `${distRoot}${base}/og/${shareSlug(route)}.png`,
          await svgToPng(svg, wasm, { fonts }),
        );
      }
    }
  } finally {
    await vite.close();
  }
}

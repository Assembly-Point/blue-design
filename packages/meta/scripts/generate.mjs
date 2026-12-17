/**
 * generate.mjs: builds the static share-card images (the 1200 x 630 pictures shown in link previews).
 *
 * Where it lives: packages/meta/scripts, run by hand whenever a card design or a page title changes. Its
 * output goes to apps/site/public/og, and the site serves those files as og:image.
 *
 * What it does: it starts a Vite server to load the card renderers from card.ts and variants.ts, draws
 * each card as SVG, and converts it to PNG with resvg (render.ts) using the Inter fonts in packages/meta/fonts.
 *
 * Worth knowing: run it from the repo root with node packages/meta/scripts/generate.mjs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const require = createRequire(import.meta.url);
await initWasm(readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
const fonts = [400, 700, 800].map(
  (w) => new Uint8Array(readFileSync(new URL(`../fonts/Inter-${w}.ttf`, import.meta.url))),
);

// Load the TypeScript sources through vite so this script shares code with the Worker.
const vite = await createServer({
  root,
  logLevel: 'silent',
  server: { middlewareMode: true },
  appType: 'custom',
});
const { variants } = await vite.ssrLoadModule('/packages/meta/src/variants.ts');
const { darkSkin } = await vite.ssrLoadModule('/packages/meta/src/card.ts');

const pages = {
  home: {
    title: 'Assembly Point Design System',
    subtitle: 'One kit for every app: components, tokens, wiki and a drag and drop builder.',
    app: 'APDS',
  },
  demo: {
    title: 'APDS Demo',
    subtitle: 'Every component and system in one live test bed.',
    app: 'APDS',
  },
  wiki: {
    title: 'APDS Wiki',
    subtitle: 'Philosophy, elements, components and systems with variants to veto.',
    app: 'APDS',
  },
  builder: {
    title: 'APDS Builder',
    subtitle: 'Compose pages from APDS components, then export clean standalone HTML.',
    app: 'APDS',
  },
  vetos: {
    title: 'APDS Vetos',
    subtitle: 'Review every design option: keep, veto or decide later.',
    app: 'APDS',
  },
};
const out = new URL('../../../apps/site/public/og/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [slug, page] of Object.entries(pages)) {
  for (const v of variants) {
    const resvg = new Resvg(v.render({ ...page, colors: darkSkin }), {
      font: { loadSystemFonts: false, defaultFontFamily: 'Inter', fontBuffers: fonts },
      fitTo: { mode: 'width', value: 1200 },
    });
    const png = resvg.render();
    if (png.width !== 1200 || png.height !== 630)
      throw new Error(`${slug}-${v.id}: ${png.width}x${png.height}`);
    writeFileSync(new URL(`${slug}-${v.id}.png`, out), png.asPng());
    resvg.free();
  }
}
await vite.close();
console.log(`wrote ${Object.keys(pages).length * variants.length} cards to apps/site/public/og`);

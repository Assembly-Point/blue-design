/**
 * favicons.mjs: writes every app icon (favicon.svg, favicon.ico, PNG sizes, Apple, Android, Windows
 * tile, Safari pinned tab) into apps/site/public, from the one drawing in packages/meta/src/icons.ts.
 * Run it with `npm run icons` after changing the mark, and commit the files: the build only copies them.
 * The PNGs are drawn with resvg (already a dependency of the share cards), so no image tool is needed.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const out = 'apps/site/public';
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});
try {
  const { ICON_FILES, ICO_SIZES, iconSvg, buildIco } = await vite.ssrLoadModule(
    '/packages/meta/src/icons.ts',
  );
  await initWasm(readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
  const png = (svg, size) =>
    new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
  const write = (file, data) => {
    mkdirSync(dirname(`${out}/${file}`), { recursive: true });
    writeFileSync(`${out}/${file}`, data);
  };
  for (const { file, kind, size } of ICON_FILES) {
    const svg = iconSvg(kind);
    if (size === undefined) {
      write(file, svg);
    } else {
      write(file, png(svg, size));
    }
  }
  write(
    'favicon.ico',
    buildIco(ICO_SIZES.map((size) => ({ size, png: png(iconSvg('tab'), size) }))),
  );
  console.log(`wrote ${ICON_FILES.length + 1} icon files to ${out}`);
} finally {
  await vite.close();
}

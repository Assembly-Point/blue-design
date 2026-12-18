// Vite plugin: replaces the <!--first-paint--> marker in index.html with the inline first-paint script.
// The script text comes from src/firstPaint.ts (the single source), bundled on demand with esbuild,
// so the apps' index.html files cannot drift from it.
import { build } from 'esbuild';

let html;

async function firstPaintHtml() {
  if (html) return html;
  const entry = new URL('./src/firstPaint.ts', import.meta.url).pathname.replace(
    /^\/([A-Za-z]:)/,
    '$1',
  );
  const out = await build({ entryPoints: [entry], bundle: true, format: 'esm', write: false });
  const mod = await import(
    `data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`
  );
  html = mod.FIRST_PAINT_HTML;
  return html;
}

export function firstPaint() {
  return {
    name: 'blue-design-first-paint',
    transformIndexHtml: {
      order: 'pre',
      handler: async (src) => src.replace('<!--first-paint-->', await firstPaintHtml()),
    },
  };
}

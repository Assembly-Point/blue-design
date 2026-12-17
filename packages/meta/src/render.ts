/**
 * render.ts: converts an SVG share card into a PNG image, inside a Worker or in Node.
 *
 * Where it lives: packages/meta. card.ts draws the card as SVG, and this file turns that SVG into the PNG
 * that social networks accept for og:image. route.ts and generate.mjs both use it.
 *
 * What it gives you: svgToPng(svg, fonts) renders the SVG with the resvg WebAssembly engine, using the font
 * files you pass in (FontBuffers). The WebAssembly module is loaded once and reused on later calls.
 *
 * Worth knowing: the engine needs its fonts passed in (FontBuffers), because a Worker has no system fonts,
 * so always pass the bundled fonts.
 */
import { initWasm, Resvg } from '@resvg/resvg-wasm';

export interface FontBuffers {
  fonts: Uint8Array[];
  defaultFamily?: string;
}

let ready: Promise<void> | undefined;

/**
 * Rasterizes an SVG card to a 1200 px wide PNG. Messenger and Facebook only accept raster og:images.
 * `wasm` is the resvg module: on Workers import it (`@resvg/resvg-wasm/index_bg.wasm`), in Node pass the bytes.
 * Fonts are injected because resvg-wasm has no system fonts.
 */
export async function svgToPng(
  svg: string,
  wasm: WebAssembly.Module | Uint8Array | ArrayBuffer,
  font: FontBuffers,
): Promise<Uint8Array> {
  ready ??= initWasm(wasm as never);
  await ready;
  const resvg = new Resvg(svg, {
    font: {
      loadSystemFonts: false,
      defaultFontFamily: font.defaultFamily ?? 'Inter',
      fontBuffers: font.fonts,
    },
    fitTo: { mode: 'width', value: 1200 },
  });
  const png = resvg.render().asPng();
  resvg.free();
  return png;
}

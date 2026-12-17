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

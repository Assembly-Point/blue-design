/**
 * icons.ts: the one list of app icons (favicons) for every platform, and the SVG that draws each one.
 *
 * Where it lives: packages/meta. share-pages.ts reads ICON_URLS for the head tags and the web manifest,
 * and scripts/favicons.mjs reads ICON_FILES and iconSvg to write the files into apps/site/public.
 *
 * What it gives you: the brand mark (a blue disc with a mint dot) drawn four ways: "tab" (a transparent
 * disc for browser tabs), "square" (full bleed, for iPhone and Windows tiles), "maskable" (full bleed with
 * the mark kept in the centre 60 percent, so Android can cut it to any shape) and "mono" (one colour with
 * the dot cut out, for the Safari pinned tab).
 *
 * Worth knowing: the files are made by `npm run icons` and committed, so the build needs no image tools.
 * Icons live under /design/ only: the site owns no path outside it, so there is no root /favicon.ico.
 */

export const ICON_BASE = '/design';

/** Brand colours of the mark: the blue of blue-design-mark.svg and the mint accent. */
export const ICON_COLORS = { disc: '#1d3f9a', dot: '#7CF2C4', mono: '#1d3f9a' } as const;

export type IconKind = 'tab' | 'square' | 'maskable' | 'mono';

export interface IconFile {
  /** Path inside apps/site/public. */
  file: string;
  kind: IconKind;
  /** Pixel size for PNG files; absent for SVG. */
  size?: number;
}

/** Every raster and vector icon the script writes. favicon.ico is built from the 16, 32 and 48 px tabs. */
export const ICON_FILES: readonly IconFile[] = [
  { file: 'favicon.svg', kind: 'tab' },
  { file: 'safari-pinned-tab.svg', kind: 'mono' },
  { file: 'icons/favicon-16.png', kind: 'tab', size: 16 },
  { file: 'icons/favicon-32.png', kind: 'tab', size: 32 },
  { file: 'icons/favicon-48.png', kind: 'tab', size: 48 },
  { file: 'apple-touch-icon.png', kind: 'square', size: 180 },
  { file: 'icons/icon-192.png', kind: 'tab', size: 192 },
  { file: 'icons/icon-512.png', kind: 'tab', size: 512 },
  { file: 'icons/icon-maskable-512.png', kind: 'maskable', size: 512 },
  { file: 'icons/mstile-150.png', kind: 'square', size: 150 },
];

/** The sizes packed into favicon.ico, read from the PNG files above. */
export const ICO_SIZES = [16, 32, 48] as const;

/** Public URLs, in the shape buildMeta takes (see schema.ts) plus the manifest icons. */
export const ICON_URLS = {
  svg: `${ICON_BASE}/favicon.svg`,
  ico: `${ICON_BASE}/favicon.ico`,
  png16: `${ICON_BASE}/icons/favicon-16.png`,
  png32: `${ICON_BASE}/icons/favicon-32.png`,
  png192: `${ICON_BASE}/icons/icon-192.png`,
  png512: `${ICON_BASE}/icons/icon-512.png`,
  maskable512: `${ICON_BASE}/icons/icon-maskable-512.png`,
  appleTouch: `${ICON_BASE}/apple-touch-icon.png`,
  maskIcon: `${ICON_BASE}/safari-pinned-tab.svg`,
  msTile: `${ICON_BASE}/icons/mstile-150.png`,
} as const;

/** Colour behind the Windows tile. */
export const MS_TILE_COLOR = ICON_COLORS.disc;

const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>Blue Design</title>${body}</svg>\n`;

/** The SVG of one icon kind, on a 32 unit grid so every size is the same drawing. */
export function iconSvg(kind: IconKind): string {
  const { disc, dot, mono } = ICON_COLORS;
  switch (kind) {
    case 'tab':
      return wrap(
        `<circle cx="16" cy="16" r="15" fill="${disc}"/><circle cx="16" cy="16" r="6" fill="${dot}"/>`,
      );
    case 'square':
      return wrap(
        `<rect width="32" height="32" fill="${disc}"/><circle cx="16" cy="16" r="11" fill="none" stroke="${dot}" stroke-opacity=".45" stroke-width="1.6"/><circle cx="16" cy="16" r="6" fill="${dot}"/>`,
      );
    case 'maskable':
      // Android keeps the middle 80 percent circle; the mark stays well inside it.
      return wrap(
        `<rect width="32" height="32" fill="${disc}"/><circle cx="16" cy="16" r="6" fill="${dot}"/>`,
      );
    case 'mono':
      // Evenodd: the dot is a hole, so Safari can paint the whole shape in the tab colour.
      return wrap(
        `<path fill="${mono}" fill-rule="evenodd" d="M16 1a15 15 0 1 0 0 30a15 15 0 1 0 0-30zM16 10a6 6 0 1 1 0 12a6 6 0 1 1 0-12z"/>`,
      );
  }
}

/** Packs PNG images into one .ico file (PNG-in-ICO, read by every browser and by Windows). */
export function buildIco(images: readonly { size: number; png: Uint8Array }[]): Uint8Array {
  const header = 6 + images.length * 16;
  const total = images.reduce((sum, i) => sum + i.png.length, header);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach((img, index) => {
    const at = 6 + index * 16;
    out[at] = img.size >= 256 ? 0 : img.size;
    out[at + 1] = img.size >= 256 ? 0 : img.size;
    view.setUint16(at + 4, 1, true); // colour planes
    view.setUint16(at + 6, 32, true); // bits per pixel
    view.setUint32(at + 8, img.png.length, true);
    view.setUint32(at + 12, offset, true);
    out.set(img.png, offset);
    offset += img.png.length;
  });
  return out;
}

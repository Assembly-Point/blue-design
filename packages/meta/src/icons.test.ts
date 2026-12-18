import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildMeta } from './build.js';
import { buildIco, ICO_SIZES, ICON_BASE, ICON_FILES, ICON_URLS } from './icons.js';
import { pageMeta, webManifest } from './share-pages.js';

const publicDir = new URL('../../../apps/site/public/', import.meta.url);
const fileOf = (url: string) => new URL(url.replace(`${ICON_BASE}/`, ''), publicDir);
const pngSize = (bytes: Uint8Array) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
};

describe('icon files', () => {
  it('ships every icon the pages point at, as a real file', () => {
    for (const url of Object.values(ICON_URLS)) {
      expect(existsSync(fileOf(url)), url).toBe(true);
    }
  });

  it('draws each PNG at the size its name promises', () => {
    for (const { file, size } of ICON_FILES) {
      if (!size) continue;
      const dims = pngSize(readFileSync(new URL(file, publicDir)));
      expect(dims, file).toEqual({ width: size, height: size });
    }
  });

  it('packs the 16, 32 and 48 px tabs into favicon.ico', () => {
    const ico = readFileSync(fileOf(ICON_URLS.ico));
    const view = new DataView(ico.buffer, ico.byteOffset);
    expect(view.getUint16(2, true)).toBe(1);
    expect(view.getUint16(4, true)).toBe(ICO_SIZES.length);
    const sizes = ICO_SIZES.map((_, i) => ico[6 + i * 16]);
    expect(sizes).toEqual([...ICO_SIZES]);
    // Each entry points at a PNG inside the file.
    const offset = view.getUint32(6 + 12, true);
    expect([...ico.subarray(offset, offset + 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it('builds an ico of the right length from any images', () => {
    const png = new Uint8Array([1, 2, 3]);
    expect(buildIco([{ size: 16, png }]).length).toBe(6 + 16 + 3);
  });
});

describe('icon head tags and manifest', () => {
  const tags = buildMeta(pageMeta('/design', 'components'));
  const links = tags.filter((t) => t.tag === 'link');
  const hrefOf = (rel: string, sizes?: string) =>
    links.find((t) => t.attrs.rel === rel && (!sizes || t.attrs.sizes === sizes))?.attrs.href;

  it('links the favicon in every format a browser or phone asks for', () => {
    expect(hrefOf('icon', 'any')).toBe(ICON_URLS.svg);
    expect(hrefOf('icon', '48x48')).toBe(ICON_URLS.ico);
    expect(hrefOf('icon', '16x16')).toBe(ICON_URLS.png16);
    expect(hrefOf('icon', '32x32')).toBe(ICON_URLS.png32);
    expect(hrefOf('apple-touch-icon', '180x180')).toBe(ICON_URLS.appleTouch);
    expect(hrefOf('mask-icon')).toBe(ICON_URLS.maskIcon);
  });

  it('gives Windows its tile image and colour', () => {
    const named = (name: string) =>
      tags.flatMap((t) => (t.tag === 'meta' && t.attrs.name === name ? [t.attrs.content] : []))[0];
    expect(named('msapplication-TileImage')).toBe(ICON_URLS.msTile);
    expect(named('msapplication-TileColor')).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('lists 192, 512 and maskable icons in the web manifest', () => {
    const { icons } = JSON.parse(webManifest('/design')) as {
      icons: { src: string; sizes: string; purpose?: string }[];
    };
    expect(icons.map((i) => i.src)).toEqual(
      expect.arrayContaining([ICON_URLS.png192, ICON_URLS.png512, ICON_URLS.maskable512]),
    );
    expect(icons.find((i) => i.src === ICON_URLS.maskable512)?.purpose).toBe('maskable');
  });
});

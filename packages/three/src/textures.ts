/**
 * textures.ts: the surface textures of the 3D scenes, drawn in code so no image file is downloaded.
 *
 * Where it lives: packages/three. usePbr.ts calls it for each surface, StudioFloor and the showcases
 * show the results. Everything runs in the browser from a seed.
 *
 * What it gives you: heightField(size, kind, seed) makes a bumpy height map for a surface kind (floor,
 * brushed, paper, tiles). From it, heightToNormal, heightToRoughness and heightToAlbedo make the three
 * PBR maps a material needs, and createPbrMaps packs them into textures. mulberry32(seed) is the small
 * seeded random generator that keeps the same seed giving the same surface.
 *
 * Worth knowing: the same seed always gives the same texture, so a scene looks identical on every visit.
 * Dispose the textures when a component unmounts (usePbr does this for you) or GPU memory will grow.
 */
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { parseColor } from './tokens';

export type SurfaceKind = 'floor' | 'brushed' | 'paper' | 'tiles';

/** Small deterministic PRNG so the same seed gives the same texture on every load and in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise, `octaves` layers summed, normalised to 0..1. */
export function heightField(size: number, kind: SurfaceKind, seed = 7): Float32Array {
  const rnd = mulberry32(seed);
  const out = new Float32Array(size * size);
  const layer = (cells: number, weight: number, stretchX = 1, stretchY = 1) => {
    const gx = Math.max(1, Math.round(cells * stretchX));
    const gy = Math.max(1, Math.round(cells * stretchY));
    const grid = new Float32Array(gx * gy);
    for (let i = 0; i < grid.length; i++) grid[i] = rnd();
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * gy;
      const y0 = Math.floor(fy);
      const ty = fy - y0;
      const sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * gx;
        const x0 = Math.floor(fx);
        const tx = fx - x0;
        const sx = tx * tx * (3 - 2 * tx);
        const g = (ix: number, iy: number) => grid[(iy % gy) * gx + (ix % gx)] ?? 0;
        const top = g(x0, y0) * (1 - sx) + g(x0 + 1, y0) * sx;
        const bot = g(x0, y0 + 1) * (1 - sx) + g(x0 + 1, y0 + 1) * sx;
        const idx = y * size + x;
        out[idx] = (out[idx] ?? 0) + (top * (1 - sy) + bot * sy) * weight;
      }
    }
  };
  if (kind === 'brushed') {
    // Long thin streaks along x.
    layer(6, 0.35, 0.08, 1);
    layer(24, 0.4, 0.04, 2);
    layer(96, 0.25, 0.02, 4);
  } else if (kind === 'paper') {
    layer(8, 0.3);
    layer(32, 0.35);
    layer(128, 0.35);
  } else {
    layer(4, 0.45);
    layer(16, 0.3);
    layer(64, 0.25);
  }
  let lo = Number.POSITIVE_INFINITY;
  let hi = Number.NEGATIVE_INFINITY;
  for (const v of out) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const span = hi - lo || 1;
  for (let i = 0; i < out.length; i++) out[i] = ((out[i] ?? 0) - lo) / span;
  if (kind === 'tiles') {
    // Grout lines every size/4 pixels sink the height.
    const cell = size / 4;
    const groove = Math.max(1, Math.round(size / 128));
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const edge = Math.min(x % cell, y % cell, cell - (x % cell), cell - (y % cell));
        if (edge < groove) out[y * size + x] = (out[y * size + x] ?? 0) * 0.15;
      }
  }
  return out;
}

/** Tangent-space normal map (RGBA bytes) from a height field, wrapping at the edges so it tiles. */
export function heightToNormal(h: Float32Array, size: number, strength: number): Uint8ClampedArray {
  const px = new Uint8ClampedArray(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)] ?? 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      px[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      px[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      px[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      px[i + 3] = 255;
    }
  return px;
}

/** Grey roughness bytes: `base` +- `spread`, low spots rougher (dirt collects there). */
export function heightToRoughness(
  h: Float32Array,
  size: number,
  base: number,
  spread: number,
): Uint8ClampedArray {
  const px = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = Math.min(1, Math.max(0, base + (0.5 - (h[i] ?? 0)) * spread));
    const v = r * 255;
    px[i * 4] = v;
    px[i * 4 + 1] = v;
    px[i * 4 + 2] = v;
    px[i * 4 + 3] = 255;
  }
  return px;
}

/** Albedo bytes: the token colour modulated by the height by +-`variation`. */
export function heightToAlbedo(
  h: Float32Array,
  size: number,
  rgb: [number, number, number],
  variation: number,
): Uint8ClampedArray {
  const px = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const k = 1 + ((h[i] ?? 0) - 0.5) * 2 * variation;
    px[i * 4] = rgb[0] * k;
    px[i * 4 + 1] = rgb[1] * k;
    px[i * 4 + 2] = rgb[2] * k;
    px[i * 4 + 3] = 255;
  }
  return px;
}

export interface PbrMaps {
  map: Texture;
  normalMap: Texture;
  roughnessMap: Texture;
  dispose: () => void;
}

const KIND_LOOK: Record<
  SurfaceKind,
  { strength: number; rough: number; spread: number; variation: number }
> = {
  floor: { strength: 3, rough: 0.62, spread: 0.5, variation: 0.1 },
  brushed: { strength: 2, rough: 0.38, spread: 0.35, variation: 0.06 },
  paper: { strength: 1.2, rough: 0.9, spread: 0.12, variation: 0.04 },
  tiles: { strength: 4, rough: 0.5, spread: 0.45, variation: 0.08 },
};

function toTexture(
  bytes: Uint8ClampedArray,
  size: number,
  srgb: boolean,
  anisotropy: number,
  repeat: number,
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.putImageData(new ImageData(new Uint8ClampedArray(bytes), size, size), 0, 0);
  const t = new CanvasTexture(canvas);
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.generateMipmaps = true;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

/** Builds albedo + normal + roughness for a surface from a token colour. Browser only. Call dispose() when done. */
export function createPbrMaps(
  kind: SurfaceKind,
  color: string,
  opts: { size: number; anisotropy: number; repeat?: number; seed?: number },
): PbrMaps {
  const { size, anisotropy, repeat = 4, seed = 7 } = opts;
  const look = KIND_LOOK[kind];
  const h = heightField(size, kind, seed);
  const rgb = parseColor(color) ?? [128, 128, 128];
  const map = toTexture(
    heightToAlbedo(h, size, rgb, look.variation),
    size,
    true,
    anisotropy,
    repeat,
  );
  const normalMap = toTexture(
    heightToNormal(h, size, look.strength),
    size,
    false,
    anisotropy,
    repeat,
  );
  const roughnessMap = toTexture(
    heightToRoughness(h, size, look.rough, look.spread),
    size,
    false,
    anisotropy,
    repeat,
  );
  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * galaxy.ts: the Assembly Point galaxy as a reusable canvas painter (no React, no WebGL).
 *
 * Backported from assembly-point js/main.js (buildLiveGalaxy, drawLiveGalaxy). A few tens of
 * thousands of points, two spiral arms, a small bulge and a thin disc, drawn as one path per
 * colour bin with additive blending. Points are fixed by the seed, so every frame and every
 * visit shows the same galaxy; `keep` thins it for weak devices (a fixed prefix of each bin).
 * Import it from "@blue-design/ui/galaxy" so apps load it only when they need it.
 */

const TAU = Math.PI * 2;

export interface GalaxyBin {
  /** Fill colour of the bin, already with its alpha. */
  fill: string;
  /** x, y, z, size for every point, in galaxy radii. */
  points: Float32Array;
}

const BIN_COLORS: readonly (readonly [number, number, number])[] = [
  [255, 228, 185],
  [235, 215, 215],
  [165, 198, 255],
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds the star cloud: 12 bins (3 colours by 4 brightnesses), core warm and rim blue. */
export function makeGalaxy(count = 20000, seed = 8812): GalaxyBin[] {
  const random = mulberry32(seed);
  const gauss = () => (random() + random() + random() + random() - 2) / 0.58;
  const bins: number[][] = Array.from({ length: 12 }, () => []);
  for (let i = 0; i < count; i++) {
    let x: number;
    let y: number;
    let z: number;
    let k: number;
    if (random() < 0.2) {
      // The bulge: a small ball.
      const r = Math.abs(gauss()) * 0.11;
      const a = random() * TAU;
      const b = Math.acos(2 * random() - 1);
      x = Math.cos(a) * Math.sin(b) * r;
      z = Math.sin(a) * Math.sin(b) * r;
      y = Math.cos(b) * r * 0.8;
      k = 0;
    } else {
      // Two arms: a log spiral, a thin disc that is thicker towards the middle.
      const r = random() ** 0.8;
      const a =
        (random() < 0.5 ? 0 : Math.PI) + 3.4 * Math.log(1 + r / 0.14) + gauss() * (0.22 + 0.32 * r);
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = gauss() * (0.012 + 0.05 * (1 - r) ** 2);
      k = r;
    }
    const w = Math.min(1, k * 1.4);
    const colour = w < 0.34 ? 0 : w < 0.67 ? 1 : 2;
    const bright = Math.min(3, Math.floor(random() * 4));
    bins[colour * 4 + bright]?.push(x, y, z, 0.55 + random() * 0.9);
  }
  return bins.map((points, i) => ({
    fill: `rgba(${(BIN_COLORS[i >> 2] ?? BIN_COLORS[0] ?? [255, 255, 255]).join(',')},${0.2 + 0.18 * (i & 3)})`,
    points: Float32Array.from(points),
  }));
}

export interface GalaxyView {
  /** Centre of the galaxy on the canvas, in CSS pixels. */
  cx: number;
  cy: number;
  /** Radius of the disc in CSS pixels. */
  radius: number;
  /** Spin of the disc, radians: the galaxy turns slowly. */
  spin?: number;
  /** 0 seen edge-on-ish and tight, 1 opened up and tilted towards us. */
  open?: number;
  /** Share of the stars drawn, 0..1 (quality). */
  keep?: number;
  /** Overall opacity, 0..1. */
  alpha?: number;
  /** Canvas size in CSS pixels, to skip points that are off screen. */
  width: number;
  height: number;
}

const SKY_TILT = -0.42;

/** Paints the galaxy on `ctx`, leaving its state as it found it. */
export function drawGalaxy(
  ctx: CanvasRenderingContext2D,
  bins: readonly GalaxyBin[],
  view: GalaxyView,
): void {
  const { cx, cy, radius: R, width, height } = view;
  const open = view.open ?? 1;
  const keep = view.keep ?? 1;
  const alpha = view.alpha ?? 1;
  if (alpha <= 0.002 || R < 1) return;
  const tilt = 0.34 + 0.2 * open;
  const cosT = Math.sqrt(1 - tilt * tilt);
  const pk = 0.1 + 0.34 * open;
  const cos = Math.cos(SKY_TILT);
  const sin = Math.sin(SKY_TILT);
  const spin = view.spin ?? 0;
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  let glow = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.3);
  glow.addColorStop(0, 'rgba(255,236,190,.5)');
  glow.addColorStop(0.4, 'rgba(255,205,140,.14)');
  glow.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-R * 0.3, -R * 0.3, R * 0.6, R * 0.6);
  ctx.save();
  ctx.rotate(SKY_TILT);
  ctx.scale(1, tilt);
  glow = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
  glow.addColorStop(0, 'rgba(150,170,255,.12)');
  glow.addColorStop(0.5, 'rgba(90,110,200,.05)');
  glow.addColorStop(1, 'rgba(60,80,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
  ctx.restore();

  ctx.globalCompositeOperation = 'lighter';
  const size = (0.9 + 0.7 * open) * Math.min(1.6, Math.max(0.8, (R * 2.7) / 700));
  const x0 = -cx;
  const x1 = width - cx;
  const y0 = -cy;
  const y1 = height - cy;
  // One path and one fill per colour bin: a rect per star would be tens of thousands of draw calls.
  for (const bin of bins) {
    ctx.fillStyle = bin.fill;
    const a = bin.points;
    const limit = (a.length * keep) & ~3;
    ctx.beginPath();
    for (let i = 0; i < limit; i += 4) {
      const px0 = a[i] ?? 0;
      const pz0 = a[i + 2] ?? 0;
      const px = px0 * cs - pz0 * sn;
      const pz = px0 * sn + pz0 * cs;
      const py = a[i + 1] ?? 0;
      const yy = pz * tilt + py * cosT;
      const d = pz * cosT - py * tilt;
      const w = 1 / (1 - d * pk);
      const sx = (px * cos - yy * sin) * R * w;
      const sy = (px * sin + yy * cos) * R * w;
      if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
      const s = (a[i + 3] ?? 1) * size * w;
      ctx.rect(sx - s / 2, sy - s / 2, s, s);
    }
    ctx.fill();
  }
  ctx.restore();
}

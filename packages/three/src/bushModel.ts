/**
 * bushModel.ts: builds the shape of one blueberry bush as plain numbers (canes, leaves, berries).
 *
 * Where it lives: packages/three. BlueberryBush turns this list into instanced meshes, and the picker demo
 * and the orchard reuse it for the potted plants.
 * What it gives you: bushModel(seed, detail) returns canes (the woody stems, two segments each), leaves
 * (a position, a direction and a size) and berries (a position, a radius and a ripening offset grouped in
 * clusters at the tips). The same seed always gives the same bush.
 * Worth knowing: no WebGL here, so it is unit tested. `detail` (0.4 to 1.25, from the quality tier) thins
 * the leaves and berries on weak devices without changing the silhouette.
 */
import { mulberry32 } from './textures';

export type V3 = [number, number, number];

export interface Cane {
  /** Three points from the root to the tip. */
  pts: [V3, V3, V3];
  radius: number;
}

export interface Leaf {
  pos: V3;
  /** Yaw around the vertical axis, radians (where the leaf points). */
  yaw: number;
  /** Pitch up (negative) or down (positive), radians. */
  pitch: number;
  roll: number;
  size: number;
  /** Colour shade 0..1 between a dark and a light green. */
  shade: number;
}

export interface BushBerry {
  pos: V3;
  radius: number;
  /** Ripening offset 0..1. */
  offset: number;
}

export interface BushShape {
  canes: Cane[];
  leaves: Leaf[];
  berries: BushBerry[];
  /** Height of the tallest cane tip, for framing. */
  height: number;
}

/** A deterministic bush about 1.6 units tall. */
export function bushModel(seed = 1, detail = 1): BushShape {
  const rnd = mulberry32(seed * 977 + 13);
  const caneCount = Math.max(5, Math.round(8 * Math.min(1, detail + 0.2)));
  const leavesPerCane = Math.max(5, Math.round(14 * detail));
  const canes: Cane[] = [];
  const leaves: Leaf[] = [];
  const berries: BushBerry[] = [];
  let height = 0;

  for (let i = 0; i < caneCount; i++) {
    const az = (i / caneCount) * Math.PI * 2 + rnd() * 0.5;
    const lean = 0.18 + rnd() * 0.32;
    const len = 1.05 + rnd() * 0.55;
    const out = (d: number): [number, number] => [Math.cos(az) * d, Math.sin(az) * d];
    const base: V3 = [Math.cos(az) * 0.05, 0, Math.sin(az) * 0.05];
    const [mx, mz] = out(Math.sin(lean) * len * 0.5);
    const [tx, tz] = out(Math.sin(lean) * len * 0.85 + 0.1);
    const mid: V3 = [mx, len * 0.5, mz];
    const tip: V3 = [tx, len, tz];
    canes.push({ pts: [base, mid, tip], radius: 0.045 + rnd() * 0.014 });
    height = Math.max(height, len);

    const at = (t: number): V3 => {
      const [a, b, s] = t < 0.5 ? [base, mid, t * 2] : [mid, tip, (t - 0.5) * 2];
      return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
    };

    for (let l = 0; l < leavesPerCane; l++) {
      const t = 0.3 + (l / leavesPerCane) * 0.7;
      const side = l % 2 === 0 ? 1 : -1;
      leaves.push({
        pos: at(t),
        yaw: az + side * (1.1 + rnd() * 0.7) + (rnd() - 0.5) * 0.4,
        pitch: -0.2 - rnd() * 0.5,
        roll: (rnd() - 0.5) * 0.6,
        size: 0.3 + rnd() * 0.16 + (1 - t) * 0.05,
        shade: rnd(),
      });
    }

    // Two clusters per cane: one at the tip and one lower down, hanging below the branch.
    for (const [t, count] of [
      [1, Math.max(3, Math.round(7 * detail))],
      [0.62, Math.max(2, Math.round(5 * detail))],
    ] as const) {
      const [ax, ay, az2] = at(t);
      for (let b = 0; b < count; b++) {
        const a = rnd() * Math.PI * 2;
        const d = 0.04 + rnd() * 0.11;
        berries.push({
          pos: [ax + Math.cos(a) * d, ay - 0.06 - rnd() * 0.14, az2 + Math.sin(a) * d],
          radius: 0.055 + rnd() * 0.025,
          offset: rnd(),
        });
      }
    }
  }
  return { canes, leaves, berries, height };
}

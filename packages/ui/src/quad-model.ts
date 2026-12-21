/**
 * quad-model.ts: pure geometry for a four-corner area drawn over a picture, free of React.
 *
 * Where it lives: packages/ui, used by QuadEditor. Ported from the Chess table app, where four
 * corners mark a board in a camera image and a projector image.
 * What it implements: moving a corner inside the picture, finding the corner under a pointer,
 * checking that the four corners make a usable convex shape, and the projective map between the
 * unit square and the shape (Heckbert), so a grid can be drawn in true perspective.
 * Gotcha: corners are listed clockwise on screen from the top left: top left, top right, bottom
 * right, bottom left. In the unit square u runs left to right along the top edge and v runs down.
 */

export interface Pt {
  x: number;
  y: number;
}

/** Four corners: top left, top right, bottom right, bottom left. */
export type Quad = readonly [Pt, Pt, Pt, Pt];

export type CornerIndex = 0 | 1 | 2 | 3;

/** Why a shape is not usable: three corners on one line, or corners that fold over (bow tie, dent). */
export type QuadProblem = 'collinear' | 'not-convex';

/** A rectangle inset from the picture edges by `inset` (a fraction of each side), as a start. */
export function defaultQuad(width: number, height: number, inset = 0.15): Quad {
  const left = width * inset;
  const right = width * (1 - inset);
  const top = height * inset;
  const bottom = height * (1 - inset);
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ];
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** The point moved to the nearest spot inside a picture of `width` by `height`. */
export function clampToBox(p: Pt, width: number, height: number): Pt {
  return { x: clamp(p.x, 0, width), y: clamp(p.y, 0, height) };
}

/** A copy of the quad with corner `index` moved to `to`, kept inside the picture. */
export function moveCorner(
  quad: Quad,
  index: CornerIndex,
  to: Pt,
  width: number,
  height: number,
): Quad {
  const next = [...quad] as [Pt, Pt, Pt, Pt];
  next[index] = clampToBox(to, width, height);
  return next;
}

/** A copy of the quad with corner `index` moved by (dx, dy), kept inside the picture. */
export function nudgeCorner(
  quad: Quad,
  index: CornerIndex,
  dx: number,
  dy: number,
  width: number,
  height: number,
): Quad {
  const from = quad[index];
  return moveCorner(quad, index, { x: from.x + dx, y: from.y + dy }, width, height);
}

/** Index of the corner within `radius` of (x, y), the nearest when several qualify, or -1. */
export function nearestCorner(quad: Quad, x: number, y: number, radius: number): number {
  let best = -1;
  let bestDistance = radius;
  quad.forEach((corner, i) => {
    const d = Math.hypot(corner.x - x, corner.y - y);
    if (d <= bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  return best;
}

/**
 * Null when the four corners make a convex shape, else the reason. `minCross` is the smallest turn
 * (in square pixels) that still counts as a corner, so three nearly aligned points are caught.
 */
export function validateQuad(quad: Quad, minCross = 1): QuadProblem | null {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = quad[i] as Pt;
    const b = quad[(i + 1) % 4] as Pt;
    const c = quad[(i + 2) % 4] as Pt;
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) < minCross) return 'collinear';
    const s = Math.sign(cross);
    if (sign !== 0 && s !== sign) return 'not-convex';
    sign = s;
  }
  return null;
}

interface Coefficients {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  g: number;
  h: number;
}

/** The eight numbers of the projective map of the unit square onto the quad. */
function coefficients(quad: Quad): Coefficients {
  const [p0, p1, p2, p3] = quad;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const flat = Math.abs(det) < 1e-9;
  const g = flat ? 0 : (sx * dy2 - dx2 * sy) / det;
  const h = flat ? 0 : (dx1 * sy - sx * dy1) / det;
  return {
    a: p1.x - p0.x + g * p1.x,
    b: p3.x - p0.x + h * p3.x,
    c: p0.x,
    d: p1.y - p0.y + g * p1.y,
    e: p3.y - p0.y + h * p3.y,
    f: p0.y,
    g,
    h,
  };
}

/** Maps the unit square (u across, v down) onto the quad in true perspective. */
export function squareToQuad(quad: Quad): (u: number, v: number) => Pt {
  const { a, b, c, d, e, f, g, h } = coefficients(quad);
  return (u, v) => {
    const w = g * u + h * v + 1;
    return { x: (a * u + b * v + c) / w, y: (d * u + e * v + f) / w };
  };
}

/** The way back: a picture point to unit-square coordinates, or null when it has none. */
export function quadToSquare(
  quad: Quad,
): (x: number, y: number) => { u: number; v: number } | null {
  const { a, b, c, d, e, f, g, h } = coefficients(quad);
  return (x, y) => {
    const m11 = a - g * x;
    const m12 = b - h * x;
    const m21 = d - g * y;
    const m22 = e - h * y;
    const det = m11 * m22 - m12 * m21;
    if (Math.abs(det) < 1e-12) return null;
    const r1 = x - c;
    const r2 = y - f;
    const u = (r1 * m22 - m12 * r2) / det;
    const v = (m11 * r2 - m21 * r1) / det;
    return Number.isFinite(u) && Number.isFinite(v) ? { u, v } : null;
  };
}

/**
 * The perspective denominator at (u, v): 1 at the top left, and lower toward the edge nearer the
 * viewer. Zero or negative means the point lies on or past the line the picture cannot show, so a
 * grid extended that far is meaningless.
 */
export function quadDepth(quad: Quad): (u: number, v: number) => number {
  const { g, h } = coefficients(quad);
  return (u, v) => g * u + h * v + 1;
}

/**
 * The lines of an n by n grid inside the quad, as segments, outer edges included. A projective map
 * keeps straight lines straight, so each line is just its two end points.
 */
export function gridSegments(quad: Quad, n: number): [Pt, Pt][] {
  const cells = Math.max(0, Math.floor(n));
  if (cells === 0) return [];
  const map = squareToQuad(quad);
  const segments: [Pt, Pt][] = [];
  for (let i = 0; i <= cells; i++) {
    const t = i / cells;
    segments.push([map(t, 0), map(t, 1)]);
    segments.push([map(0, t), map(1, t)]);
  }
  return segments;
}

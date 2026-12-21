import { describe, expect, it } from 'vitest';
import {
  defaultQuad,
  gridSegments,
  moveCorner,
  nearestCorner,
  nudgeCorner,
  type Pt,
  type Quad,
  quadDepth,
  quadToSquare,
  squareToQuad,
  validateQuad,
} from './quad-model';

/** A board seen from low on one side: the top edge is shorter than the bottom edge. */
const TRAPEZOID: Quad = [
  { x: 200, y: 100 },
  { x: 440, y: 100 },
  { x: 560, y: 380 },
  { x: 80, y: 380 },
];

const near = (a: Pt, b: Pt) => {
  expect(a.x).toBeCloseTo(b.x, 6);
  expect(a.y).toBeCloseTo(b.y, 6);
};

describe('defaultQuad', () => {
  it('insets a rectangle from the picture edges, clockwise from the top left', () => {
    const q = defaultQuad(400, 200, 0.1);
    expect(q).toEqual([
      { x: 40, y: 20 },
      { x: 360, y: 20 },
      { x: 360, y: 180 },
      { x: 40, y: 180 },
    ]);
    expect(validateQuad(q)).toBeNull();
  });
});

describe('moving corners', () => {
  const q = defaultQuad(100, 100, 0.2);

  it('keeps a dragged corner inside the picture and leaves the input untouched', () => {
    const moved = moveCorner(q, 0, { x: -50, y: 500 }, 100, 100);
    expect(moved[0]).toEqual({ x: 0, y: 100 });
    expect(q[0]).toEqual({ x: 20, y: 20 });
    expect(moved[1]).toBe(q[1]);
  });

  it('nudges by a step and stops at the edge', () => {
    expect(nudgeCorner(q, 2, 5, -5, 100, 100)[2]).toEqual({ x: 85, y: 75 });
    expect(nudgeCorner(q, 2, 50, 50, 100, 100)[2]).toEqual({ x: 100, y: 100 });
  });

  it('finds the nearest corner within the grab radius', () => {
    expect(nearestCorner(q, 22, 21, 10)).toBe(0);
    expect(nearestCorner(q, 50, 50, 10)).toBe(-1);
    const close = defaultQuad(100, 100, 0.49);
    expect(nearestCorner(close, 51, 51, 20)).toBe(2);
  });
});

describe('validateQuad', () => {
  it('accepts a trapezoid and a rotated square', () => {
    expect(validateQuad(TRAPEZOID)).toBeNull();
    const diamond: Quad = [
      { x: 50, y: 0 },
      { x: 100, y: 50 },
      { x: 50, y: 100 },
      { x: 0, y: 50 },
    ];
    expect(validateQuad(diamond)).toBeNull();
  });

  it('rejects a bow tie and a dented shape as not convex', () => {
    const bowTie: Quad = [
      { x: 0, y: 0 },
      { x: 100, y: 100 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
    ];
    expect(validateQuad(bowTie)).toBe('not-convex');
    const dent: Quad = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 20, y: 20 },
      { x: 0, y: 100 },
    ];
    expect(validateQuad(dent)).toBe('not-convex');
  });

  it('rejects three corners on a line', () => {
    const line: Quad = [
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 100, y: 0 },
      { x: 50, y: 80 },
    ];
    expect(validateQuad(line)).toBe('collinear');
  });
});

describe('projective map', () => {
  it('sends the unit square corners to the quad corners', () => {
    const map = squareToQuad(TRAPEZOID);
    near(map(0, 0), TRAPEZOID[0]);
    near(map(1, 0), TRAPEZOID[1]);
    near(map(1, 1), TRAPEZOID[2]);
    near(map(0, 1), TRAPEZOID[3]);
  });

  it('draws the middle row nearer the far edge than a flat map would (perspective)', () => {
    const map = squareToQuad(TRAPEZOID);
    const middle = map(0.5, 0.5);
    // A flat (affine) map would put the centre at y = 240; perspective pulls it toward the far, short edge.
    expect(middle.y).toBeLessThan(240);
    expect(middle.x).toBeCloseTo(320, 6);
  });

  it('round-trips a point through the inverse', () => {
    const forward = squareToQuad(TRAPEZOID);
    const back = quadToSquare(TRAPEZOID);
    for (const [u, v] of [
      [0.25, 0.75],
      [0.9, 0.1],
      [0.5, 0.5],
    ] as const) {
      const p = forward(u, v);
      const r = back(p.x, p.y);
      expect(r?.u).toBeCloseTo(u, 6);
      expect(r?.v).toBeCloseTo(v, 6);
    }
  });

  it('reduces to a plain scale for a rectangle', () => {
    const rect = defaultQuad(200, 100, 0);
    near(squareToQuad(rect)(0.5, 0.25), { x: 100, y: 25 });
    expect(quadDepth(rect)(0.7, 0.3)).toBeCloseTo(1, 9);
  });

  it('lowers the depth toward the near edge and turns negative once a point is past the viewer', () => {
    const depth = quadDepth(TRAPEZOID);
    expect(depth(0, 0)).toBe(1);
    expect(depth(0, 1)).toBeCloseTo(0.5, 6);
    expect(depth(0, 3)).toBeLessThan(0);
  });
});

describe('gridSegments', () => {
  it('returns two lines per division, edges included', () => {
    expect(gridSegments(TRAPEZOID, 8)).toHaveLength(18);
    expect(gridSegments(TRAPEZOID, 1)).toHaveLength(4);
  });

  it('draws nothing for zero cells', () => {
    expect(gridSegments(TRAPEZOID, 0)).toEqual([]);
  });

  it('starts the outer edges on the corners', () => {
    const [first, second] = gridSegments(TRAPEZOID, 4);
    near((first as [Pt, Pt])[0], TRAPEZOID[0]);
    near((first as [Pt, Pt])[1], TRAPEZOID[3]);
    near((second as [Pt, Pt])[0], TRAPEZOID[0]);
    near((second as [Pt, Pt])[1], TRAPEZOID[1]);
  });
});

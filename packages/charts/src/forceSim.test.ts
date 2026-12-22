import { describe, expect, it } from 'vitest';
import { initBodies, neighbours, settle, spacing, step } from './forceSim';

const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id }));
const links = [
  { source: 'a', target: 'b' },
  { source: 'b', target: 'c' },
  { source: 'c', target: 'd' },
];

describe('force sim', () => {
  it('is deterministic and finite', () => {
    const r1 = settle(initBodies(nodes, 400, 300), links, 400, 300);
    const r2 = settle(initBodies(nodes, 400, 300), links, 400, 300);
    expect(r1).toEqual(r2);
    for (const b of r1) {
      expect(Number.isFinite(b.x) && Number.isFinite(b.y)).toBe(true);
    }
  });
  it('settles: kinetic energy drops', () => {
    const b = initBodies(nodes, 400, 300);
    const k0 = step(b, links, 400, 300, 1);
    settle(b, links, 400, 300, 200);
    expect(step(b, links, 400, 300, 0.05)).toBeLessThan(k0);
  });
  it('keeps linked nodes near their rest length', () => {
    const pair = [
      { id: 'a', label: 'a' },
      { id: 'b', label: 'b' },
    ];
    const b = settle(initBodies(pair, 400, 300), [{ source: 'a', target: 'b' }], 400, 300);
    const d = Math.hypot((b[0]?.x ?? 0) - (b[1]?.x ?? 0), (b[0]?.y ?? 0) - (b[1]?.y ?? 0));
    const rest = spacing(2, 400, 300);
    expect(d).toBeGreaterThan(rest * 0.6);
    expect(d).toBeLessThan(rest * 1.6);
  });
  it('spreads nodes apart and keeps them inside the box', () => {
    const many = Array.from({ length: 8 }, (_, i) => ({ id: `${i}`, label: `${i}` }));
    const web = many.slice(1).map((n, i) => ({ source: `${Math.floor(i / 2)}`, target: n.id }));
    const b = settle(initBodies(many, 600, 320), web, 600, 320);
    for (const [i, a] of b.entries()) {
      expect(a.x >= 0 && a.x <= 600 && a.y >= 0 && a.y <= 320).toBe(true);
      for (const o of b.slice(i + 1)) expect(Math.hypot(a.x - o.x, a.y - o.y)).toBeGreaterThan(60);
    }
  });
  it('never moves pinned bodies and survives overlapping starts', () => {
    const b = [
      { id: 'a', x: 5, y: 5, vx: 0, vy: 0, fixed: true },
      { id: 'b', x: 5, y: 5, vx: 0, vy: 0 },
    ];
    step(b, [], 100, 100, 1);
    expect(b[0]).toMatchObject({ x: 5, y: 5 });
    expect(Number.isFinite(b[1]?.x)).toBe(true);
  });
  it('lists neighbours both ways', () => {
    expect(neighbours(links, 'b').sort()).toEqual(['a', 'c']);
    expect(neighbours(links, 'zz')).toEqual([]);
  });
});

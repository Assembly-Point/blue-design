import { describe, expect, it } from 'vitest';
import { projectRegions } from './map2dModel';

const square = (id: string, value: number, lon: number) => ({
  id,
  name: id,
  value,
  rings: [
    [
      [lon, 45],
      [lon + 1, 45],
      [lon + 1, 46],
      [lon, 46],
    ] as [number, number][],
  ],
});

describe('projectRegions', () => {
  it('returns nothing for no regions', () => {
    expect(projectRegions([])).toEqual([]);
  });

  it('scales values to 0..1 against the largest', () => {
    const out = projectRegions([square('a', 25, 0), square('b', 100, 2)]);
    expect(out.find((r) => r.id === 'a')?.t).toBeCloseTo(0.25);
    expect(out.find((r) => r.id === 'b')?.t).toBeCloseTo(1);
  });

  it('keeps every point inside the box', () => {
    const out = projectRegions([square('a', 1, 0), square('b', 1, 2)], 600, 400, 12);
    const nums = out.flatMap((r) => r.d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const ys = nums.filter((_, i) => i % 2 === 1);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThanOrEqual(600);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(400);
  });

  it('closes every ring with Z', () => {
    const [r] = projectRegions([square('a', 1, 0)]);
    expect(r?.d.endsWith('Z')).toBe(true);
  });
});

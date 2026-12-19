import { describe, expect, it } from 'vitest';
import { makeGalaxy } from './galaxy';

describe('makeGalaxy', () => {
  it('is the same galaxy for the same seed and keeps every point inside the disc', () => {
    const a = makeGalaxy(2000, 5);
    const b = makeGalaxy(2000, 5);
    expect(a.map((bin) => Array.from(bin.points))).toEqual(b.map((bin) => Array.from(bin.points)));
    const total = a.reduce((sum, bin) => sum + bin.points.length / 4, 0);
    expect(total).toBe(2000);
    for (const bin of a) {
      for (let i = 0; i < bin.points.length; i += 4) {
        expect(Math.hypot(bin.points[i] ?? 9, bin.points[i + 2] ?? 9)).toBeLessThan(1.01);
      }
    }
  });
});

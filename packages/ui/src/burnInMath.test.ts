import { describe, expect, it } from 'vitest';
import { burnInOffset } from './burnInMath';

describe('burnInOffset', () => {
  it('gives the same answer for the same hour', () => {
    expect(burnInOffset(14, 16, 6, 1)).toEqual(burnInOffset(14, 16, 6, 1));
  });

  it('stays inside the range plus the jitter, for every hour and seed', () => {
    for (let hour = 0; hour < 24; hour++) {
      for (let seed = 0; seed < 3; seed++) {
        const { x, y } = burnInOffset(hour, 16, 6, seed);
        expect(Math.abs(x)).toBeLessThanOrEqual(16 + 6);
        expect(Math.abs(y)).toBeLessThanOrEqual(6);
      }
    }
  });

  it('visits left, middle and right columns over three hours', () => {
    const columns = [0, 1, 2].map((hour) => Math.round(burnInOffset(hour, 100, 0).x));
    expect([...columns].sort((a, b) => a - b)).toEqual([-100, 0, 100]);
  });

  it('moves two seeds apart in the same hour', () => {
    const a = burnInOffset(9, 100, 0, 0);
    const b = burnInOffset(9, 100, 0, 1);
    expect(a.x).not.toBe(b.x);
  });

  it('does not move at all when range and jitter are zero', () => {
    expect(burnInOffset(5, 0, 0)).toEqual({ x: 0, y: 0 });
  });
});

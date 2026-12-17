import { describe, expect, it } from 'vitest';
import {
  arcPath,
  bandScale,
  canvasBacking,
  extent,
  formatCompact,
  linearScale,
  nearestIndex,
  niceStep,
  niceTicks,
  stack,
} from './scale';

describe('scales', () => {
  it('maps and inverts linearly', () => {
    const s = linearScale(0, 10, 100, 200);
    expect(s(5)).toBe(150);
    expect(s.invert(150)).toBe(5);
  });
  it('handles a flat domain', () => {
    expect(Number.isFinite(linearScale(3, 3, 0, 10)(3))).toBe(true);
  });
  it('bands centre their bars', () => {
    const b = bandScale(4, 0, 100, 0.2);
    expect(b.step).toBe(25);
    expect(b.width).toBe(20);
    expect(b.start(0)).toBe(2.5);
  });
});

describe('ticks', () => {
  it('rounds steps to 1/2/5', () => {
    expect(niceStep(0.7)).toBe(1);
    expect(niceStep(1.6)).toBe(2);
    expect(niceStep(3)).toBe(5);
    expect(niceStep(7)).toBe(10);
    expect(niceStep(-1)).toBe(1);
  });
  it('covers the range', () => {
    const t = niceTicks(3, 97, 5);
    expect(t[0]).toBeLessThanOrEqual(3);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(97);
    expect(t).toEqual([0, 20, 40, 60, 80, 100]);
  });
  it('handles equal and reversed bounds and float noise', () => {
    expect(niceTicks(5, 5).length).toBeGreaterThan(1);
    expect(niceTicks(10, 0)).toEqual(niceTicks(0, 10));
    expect(niceTicks(0, 1, 10)).toContain(0.3);
  });
});

describe('data helpers', () => {
  it('extent skips non finite', () => {
    expect(extent([3, Number.NaN, -1, 8])).toEqual([-1, 8]);
    expect(extent([])).toEqual([0, 1]);
  });
  it('finds the nearest index', () => {
    const xs = [0, 10, 20, 30];
    expect(nearestIndex(xs, 14)).toBe(1);
    expect(nearestIndex(xs, 16)).toBe(2);
    expect(nearestIndex(xs, -5)).toBe(0);
    expect(nearestIndex(xs, 99)).toBe(3);
    expect(nearestIndex([], 1)).toBe(-1);
  });
  it('stacks and clamps negatives', () => {
    const s = stack([
      [1, 2],
      [3, -4],
    ]);
    expect(s[1]).toEqual([
      [1, 4],
      [2, 2],
    ]);
  });
  it('formats compactly', () => {
    expect(formatCompact(12500)).toBe('12.5k');
    expect(formatCompact(3.456)).toBe('3.46');
    expect(formatCompact(2_000_000)).toBe('2M');
  });
  it('sizes canvases for dpr', () => {
    expect(canvasBacking(100, 50, 2)).toEqual({ width: 200, height: 100, ratio: 2 });
    expect(canvasBacking(100, 50, 9).ratio).toBe(4);
    expect(canvasBacking(100, 50, 0).ratio).toBe(1);
  });
  it('builds a closed arc path', () => {
    expect(arcPath(50, 50, 20, 40, 0, Math.PI)).toMatch(/^M.*Z$/);
    expect(arcPath(50, 50, 20, 40, 0, Math.PI * 2)).toContain('A');
  });
});

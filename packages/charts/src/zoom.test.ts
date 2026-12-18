import { describe, expect, it } from 'vitest';
import { panWindow, wheelFactor, wheelZooms, zoomAt, zoomKey, zoomWindow } from './zoom';

describe('zoomAt', () => {
  it('keeps the anchor point fixed', () => {
    const v = zoomAt({ x: 10, y: 20, k: 1 }, 100, 100, 2);
    expect(v.k).toBe(2);
    expect(100 * 1 - (100 - 10) * 0 + 0).toBe(100);
    // world point under the cursor before: (100-10)/1 = 90; after: (100-x)/2
    expect((100 - v.x) / v.k).toBeCloseTo(90);
    expect((100 - v.y) / v.k).toBeCloseTo(80);
  });
  it('clamps zoom', () => {
    expect(zoomAt({ x: 0, y: 0, k: 1 }, 0, 0, 100).k).toBe(4);
    expect(zoomAt({ x: 0, y: 0, k: 1 }, 0, 0, 0.001).k).toBe(0.2);
  });
});

describe('zoomWindow', () => {
  const full: [number, number] = [0, 100];
  it('narrows around the anchor and stays inside', () => {
    expect(zoomWindow([0, 100], full, 0.5, 2)).toEqual([25, 75]);
    expect(zoomWindow([0, 100], full, 0, 4)).toEqual([0, 25]);
    expect(zoomWindow([0, 100], full, 1, 4)).toEqual([75, 100]);
  });
  it('cannot zoom out past the full extent', () => {
    expect(zoomWindow([25, 75], full, 0.5, 0.1)).toEqual([0, 100]);
  });
  it('pans and clamps at the ends', () => {
    expect(panWindow([20, 40], full, 0.5)).toEqual([30, 50]);
    expect(panWindow([80, 100], full, 5)).toEqual([80, 100]);
    expect(panWindow([0, 20], full, -5)).toEqual([0, 20]);
  });
});

describe('input rules', () => {
  it('plain wheel does not zoom, ctrl does', () => {
    expect(wheelZooms({ ctrlKey: false, metaKey: false })).toBe(false);
    expect(wheelZooms({ ctrlKey: true, metaKey: false })).toBe(true);
    expect(wheelZooms({ ctrlKey: false, metaKey: false }, true)).toBe(true);
    expect(wheelFactor(-100)).toBeGreaterThan(1);
    expect(wheelFactor(100)).toBeLessThan(1);
  });
  it('maps keys', () => {
    expect(zoomKey('+')).toEqual({ type: 'zoom', factor: 1.25 });
    expect(zoomKey('0')).toEqual({ type: 'reset' });
    expect(zoomKey('a')).toBeNull();
  });
});

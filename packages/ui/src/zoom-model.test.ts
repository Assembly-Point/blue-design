import { describe, expect, it } from 'vitest';
import {
  clampPan,
  clampZoom,
  maxPan,
  panKeyDelta,
  pinchZoom,
  wheelZoom,
  ZOOM_MAX,
  ZOOM_MIN,
  zoomIn,
  zoomKeyAction,
  zoomOut,
} from './zoom-model';

describe('zoom limits', () => {
  it('keeps zoom between 0.25 and 5', () => {
    expect(clampZoom(0.01)).toBe(ZOOM_MIN);
    expect(clampZoom(99)).toBe(ZOOM_MAX);
    expect(clampZoom(2)).toBe(2);
  });

  it('falls back to 1 for values that are not numbers', () => {
    expect(clampZoom(Number.NaN)).toBe(1);
  });

  it('steps in and out and stops at the limits', () => {
    expect(zoomIn(1)).toBeCloseTo(1.25);
    expect(zoomOut(1)).toBeCloseTo(0.8);
    expect(zoomIn(ZOOM_MAX)).toBe(ZOOM_MAX);
    expect(zoomOut(ZOOM_MIN)).toBe(ZOOM_MIN);
  });
});

describe('wheel and pinch', () => {
  it('zooms in on wheel up and out on wheel down', () => {
    expect(wheelZoom(1, -100)).toBeGreaterThan(1);
    expect(wheelZoom(1, 100)).toBeLessThan(1);
  });

  it('ignores a zero wheel delta', () => {
    expect(wheelZoom(2, 0)).toBe(2);
  });

  it('scales the zoom by the pinch distance ratio, within limits', () => {
    expect(pinchZoom(1, 100, 200)).toBe(2);
    expect(pinchZoom(1, 100, 1000)).toBe(ZOOM_MAX);
    expect(pinchZoom(1, 0, 200)).toBe(1);
  });
});

describe('pan', () => {
  it('cannot pan while the image fits the viewport', () => {
    expect(maxPan(1, 400)).toBe(0);
    expect(clampPan(120, 0.5, 400)).toBe(0);
  });

  it('allows half the overflow in each direction when zoomed', () => {
    // At 2x a 400 px viewport shows 800 px of image: 200 px either side of centre.
    expect(maxPan(2, 400)).toBe(200);
    expect(clampPan(500, 2, 400)).toBe(200);
    expect(clampPan(-500, 2, 400)).toBe(-200);
    expect(clampPan(50, 2, 400)).toBe(50);
  });
});

describe('keys', () => {
  it('maps + = - _ 0 to zoom actions', () => {
    expect(zoomKeyAction('+')).toBe('in');
    expect(zoomKeyAction('=')).toBe('in');
    expect(zoomKeyAction('-')).toBe('out');
    expect(zoomKeyAction('_')).toBe('out');
    expect(zoomKeyAction('0')).toBe('reset');
    expect(zoomKeyAction('a')).toBeNull();
  });

  it('maps arrows to a pan move in the direction of the arrow', () => {
    expect(panKeyDelta('ArrowLeft', 10)).toEqual({ dx: -10, dy: 0 });
    expect(panKeyDelta('ArrowDown', 10)).toEqual({ dx: 0, dy: 10 });
    expect(panKeyDelta('Escape')).toBeNull();
  });
});

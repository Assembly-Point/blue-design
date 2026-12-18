import { describe, expect, it } from 'vitest';
import {
  clampPan,
  clampZoom,
  doubleClickZoom,
  maxPan,
  panKeyDelta,
  pinchZoom,
  wheelZoom,
  ZOOM_MAX,
  ZOOM_MIN,
  zoomAtPoint,
  zoomIn,
  zoomKeyAction,
  zoomOut,
} from './zoom-model';

describe('zoom limits', () => {
  it('keeps zoom between 0.25 and 8', () => {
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

  it('zooms faster for a trackpad pinch and for wheels that report lines', () => {
    expect(wheelZoom(1, -10, 0, true)).toBeGreaterThan(wheelZoom(1, -10));
    expect(wheelZoom(1, -3, 1)).toBeGreaterThan(wheelZoom(1, -3, 0));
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
  it('lets a fitted image move until 64 px of it are left in view', () => {
    // 400 px viewport, image fitted to 400 px: its edge may reach 64 px inside the far side.
    expect(maxPan(1, 400)).toBe(336);
    expect(clampPan(900, 1, 400)).toBe(336);
    expect(clampPan(-120, 1, 400)).toBe(-120);
  });

  it('allows more travel the more it is zoomed, and less for a smaller picture', () => {
    expect(maxPan(2, 400)).toBe(536);
    expect(maxPan(1, 400, 200)).toBe(236);
  });

  it('never allows a negative limit and ignores values that are not numbers', () => {
    expect(maxPan(0.25, 100, 100, 500)).toBe(0);
    expect(clampPan(Number.NaN, 2, 400)).toBe(0);
  });
});

describe('zoom around a point', () => {
  it('keeps the image point under the pointer in place', () => {
    const next = zoomAtPoint({ zoom: 1, x: 0, y: 0 }, 2, 100, -50);
    expect(next).toEqual({ zoom: 2, x: -100, y: 50 });
    // The point under the pointer before: (100 - 0) / 1; after: (100 - -100) / 2. Same.
    expect((100 - next.x) / next.zoom).toBe(100);
  });

  it('keeps the point fixed when starting from a moved view', () => {
    const next = zoomAtPoint({ zoom: 2, x: 30, y: -20 }, 4, 60, 10);
    expect((60 - next.x) / next.zoom).toBeCloseTo((60 - 30) / 2);
    expect((10 - next.y) / next.zoom).toBeCloseTo((10 + 20) / 2);
  });

  it('zooms about the centre when the point is the centre', () => {
    expect(zoomAtPoint({ zoom: 1, x: 0, y: 0 }, 3, 0, 0)).toEqual({ zoom: 3, x: 0, y: 0 });
  });

  it('stops at the zoom limits', () => {
    expect(zoomAtPoint({ zoom: 1, x: 0, y: 0 }, 99, 0, 0).zoom).toBe(ZOOM_MAX);
  });
});

describe('double click', () => {
  it('zooms in from the fitted view and fits again from a zoomed one', () => {
    expect(doubleClickZoom(1)).toBe(2.5);
    expect(doubleClickZoom(0.5)).toBe(2.5);
    expect(doubleClickZoom(3)).toBe(1);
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

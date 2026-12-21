import { describe, expect, it } from 'vitest';
import {
  applyViewportScale,
  installViewportScale,
  VIEWPORT_SCALE_MAX,
  VIEWPORT_SCALE_VAR,
  type ViewportTarget,
  type ViewportWindow,
  viewportScaleFor,
} from './viewportScale';

function fakeTarget(): ViewportTarget & { vars: Record<string, string> } {
  const vars: Record<string, string> = {};
  return {
    vars,
    style: {
      setProperty: (name, value) => {
        vars[name] = value;
      },
      removeProperty: (name) => {
        delete vars[name];
      },
    },
  };
}

function fakeWindow(width: number, height: number) {
  const listeners = new Set<() => void>();
  const win: ViewportWindow & { resizeTo(w: number, h: number): void; count(): number } = {
    innerWidth: width,
    innerHeight: height,
    addEventListener: (_type, fn) => {
      listeners.add(fn);
    },
    removeEventListener: (_type, fn) => {
      listeners.delete(fn);
    },
    resizeTo(w, h) {
      win.innerWidth = w;
      win.innerHeight = h;
      for (const fn of listeners) fn();
    },
    count: () => listeners.size,
  };
  return win;
}

describe('viewportScaleFor', () => {
  it('is 1 on laptop and phone sizes, never below 1', () => {
    expect(viewportScaleFor(1440, 900)).toBe(1);
    expect(viewportScaleFor(390, 844)).toBe(1);
    expect(viewportScaleFor(1800, 1000)).toBe(1);
  });

  it('grows with the tighter side of a large screen', () => {
    expect(viewportScaleFor(2560, 1440)).toBeCloseTo(1.422, 2);
    // Wide but short: the height limits it.
    expect(viewportScaleFor(3840, 1100)).toBeCloseTo(1.1, 2);
  });

  it('stops at the cap', () => {
    expect(viewportScaleFor(7680, 4320)).toBe(VIEWPORT_SCALE_MAX);
  });

  it('answers 1 for a size that makes no sense', () => {
    expect(viewportScaleFor(0, 1000)).toBe(1);
    expect(viewportScaleFor(Number.NaN, 1000)).toBe(1);
    expect(viewportScaleFor(2000, -5)).toBe(1);
  });
});

describe('applyViewportScale', () => {
  it('writes the variable above 1 and removes it at 1', () => {
    const target = fakeTarget();
    applyViewportScale(target, 1.4444);
    expect(target.vars[VIEWPORT_SCALE_VAR]).toBe('1.444');
    applyViewportScale(target, 1);
    expect(target.vars).toEqual({});
  });
});

describe('installViewportScale', () => {
  it('applies now, follows a resize, and restores the default when stopped', () => {
    const win = fakeWindow(2560, 1440);
    const target = fakeTarget();
    const stop = installViewportScale(win, target);
    expect(target.vars[VIEWPORT_SCALE_VAR]).toBe('1.422');

    win.resizeTo(1280, 720);
    expect(target.vars).toEqual({});

    win.resizeTo(3840, 2160);
    expect(target.vars[VIEWPORT_SCALE_VAR]).toBe('1.750');

    stop();
    expect(win.count()).toBe(0);
    expect(target.vars).toEqual({});
  });
});

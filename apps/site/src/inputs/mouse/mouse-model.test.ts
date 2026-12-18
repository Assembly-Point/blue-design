import { describe, expect, it } from 'vitest';
import {
  commit,
  createStrokeBuilder,
  EMPTY_HISTORY,
  redo,
  type Stroke,
  undo,
  visibleStrokes,
  widthOf,
} from './builder';
import { createInterpolator } from './curves';
import { estimateMotion, MAX_REACH, predictTail } from './predict';
import { DEFAULT_SETTINGS, normalizeSettings, type Pt, RANGES } from './settings';
import { createSmoother } from './smoothing';

const pt = (x: number, y: number, t: number, p = 1): Pt => ({ x, y, t, p });
const line = (n: number, vx: number, vy = 0): Pt[] =>
  Array.from({ length: n }, (_, i) => pt(i * 8 * vx, i * 8 * vy, i * 8));

describe('settings', () => {
  it('clamps numbers into their range and falls back for junk', () => {
    const s = normalizeSettings({
      size: 9999,
      opacity: -1,
      smooth: 'nope',
      color: 'red',
      beta: NaN,
    });
    expect(s.size).toBe(RANGES.size[1]);
    expect(s.opacity).toBe(RANGES.opacity[0]);
    expect(s.smooth).toBe(DEFAULT_SETTINGS.smooth);
    expect(s.color).toBe('auto');
    expect(s.beta).toBe(DEFAULT_SETTINGS.beta);
  });

  it('keeps valid values and ignores a non-object', () => {
    expect(
      normalizeSettings({ color: '#ff8800', interp: 'linear', coalesced: false }),
    ).toMatchObject({
      color: '#ff8800',
      interp: 'linear',
      coalesced: false,
    });
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});

describe('smoothing', () => {
  const base = { amount: 0.5, minCutoff: 1, beta: 0.01 };

  it('ema with amount 0 is the identity, and with more amount it lags a step', () => {
    const off = createSmoother({ kind: 'ema', ...base, amount: 0 });
    off.push(pt(0, 0, 0));
    expect(off.push(pt(10, 0, 8)).x).toBe(10);
    const lazy = createSmoother({ kind: 'ema', ...base, amount: 0.8 });
    lazy.push(pt(0, 0, 0));
    const out = lazy.push(pt(10, 0, 8)).x;
    expect(out).toBeGreaterThan(0);
    expect(out).toBeLessThan(5);
  });

  it('average gives the mean of the window', () => {
    const avg = createSmoother({ kind: 'average', ...base, amount: 1 });
    avg.push(pt(0, 0, 0));
    avg.push(pt(10, 0, 8));
    expect(avg.push(pt(20, 0, 16)).x).toBe(10);
  });

  it('one euro calms jitter at rest', () => {
    const f = createSmoother({ kind: 'oneEuro', ...base, minCutoff: 0.5, beta: 0 });
    let spread = 0;
    for (let i = 0; i < 60; i++) {
      const noise = i % 2 === 0 ? 2 : -2;
      const out = f.push(pt(100 + noise, 50, i * 8));
      if (i > 30) spread = Math.max(spread, Math.abs(out.x - 100));
    }
    expect(spread).toBeLessThan(1);
  });

  it('one euro follows a fast stroke closely when beta is high', () => {
    const f = createSmoother({ kind: 'oneEuro', ...base, minCutoff: 0.5, beta: 0.1 });
    let out = pt(0, 0, 0);
    for (let i = 0; i < 40; i++) out = f.push(pt(i * 16, 0, i * 8));
    expect(39 * 16 - out.x).toBeLessThan(40);
  });

  it('string ignores moves shorter than its length and then follows at that distance', () => {
    const s = createSmoother({ kind: 'string', ...base, amount: 0.5 });
    s.push(pt(0, 0, 0));
    expect(s.push(pt(10, 0, 8)).x).toBe(0);
    expect(s.push(pt(100, 0, 16)).x).toBeCloseTo(60, 5);
    expect(s.end(pt(100, 0, 16))).toBeNull();
  });
});

describe('interpolation', () => {
  const run = (kind: 'off' | 'linear' | 'quadratic' | 'catmull', pts: Pt[], spacing = 5) => {
    const it = createInterpolator(kind, spacing);
    return [...pts.flatMap((p) => it.push(p)), ...it.end()];
  };
  const bend = [pt(0, 0, 0), pt(50, 0, 10), pt(100, 40, 20), pt(150, 40, 30)];

  it('off keeps the points', () => {
    expect(run('off', bend)).toHaveLength(bend.length);
  });

  it('linear spaces samples evenly along the path', () => {
    const out = run('linear', [pt(0, 0, 0), pt(100, 0, 10)], 10);
    expect(out).toHaveLength(11);
    for (let i = 1; i < out.length; i++)
      expect((out[i] as Pt).x - (out[i - 1] as Pt).x).toBeCloseTo(10, 5);
  });

  it('every curve starts at the first point and ends at the last', () => {
    for (const kind of ['linear', 'quadratic', 'catmull'] as const) {
      const out = run(kind, bend);
      expect(out[0]).toMatchObject({ x: 0, y: 0 });
      const end = out[out.length - 1] as Pt;
      if (kind === 'quadratic') expect(Math.hypot(end.x - 150, end.y - 40)).toBeLessThan(0.01);
      else expect(end).toMatchObject({ x: 150, y: 40 });
      expect(out.length).toBeGreaterThan(bend.length);
    }
  });

  it('catmull passes through its inner points', () => {
    const out = run('catmull', bend, 1);
    const near = (x: number, y: number) =>
      Math.min(...out.map((p) => Math.hypot(p.x - x, p.y - y)));
    expect(near(50, 0)).toBeLessThan(0.01);
    expect(near(100, 40)).toBeLessThan(0.01);
  });

  it('catmull waits for the next points before it draws a segment', () => {
    const it = createInterpolator('catmull', 5);
    expect(it.push(pt(0, 0, 0))).toHaveLength(1);
    expect(it.push(pt(50, 0, 10))).toHaveLength(0);
    expect(it.push(pt(100, 0, 20)).length).toBeGreaterThan(0);
  });
});

describe('prediction', () => {
  it('estimates a steady velocity in px per ms', () => {
    const m = estimateMotion(line(10, 1, 0.5));
    expect(m.vx).toBeCloseTo(1, 5);
    expect(m.vy).toBeCloseTo(0.5, 5);
    expect(m.ax).toBeCloseTo(0, 5);
  });

  it('extends a steady motion by velocity times the look-ahead', () => {
    const pts = line(10, 1);
    const tail = predictTail(pts, 'velocity', 40, 0);
    const end = tail[tail.length - 1] as Pt;
    expect(end.x - (pts[9] as Pt).x).toBeCloseTo(40, 3);
    expect(end.t - (pts[9] as Pt).t).toBe(40);
  });

  it('damping shortens the guess', () => {
    const pts = line(10, 1);
    const far = (predictTail(pts, 'velocity', 60, 0).at(-1) as Pt).x;
    const near = (predictTail(pts, 'velocity', 60, 1).at(-1) as Pt).x;
    expect(near).toBeLessThan(far);
  });

  it('a slowing pointer is predicted to stop, never to turn back', () => {
    const slowing = Array.from({ length: 10 }, (_, i) => {
      const t = i * 8;
      return pt(2 * t - 0.01 * t * t, 0, t);
    });
    const tail = predictTail(slowing, 'acceleration', 120, 0);
    const xs = [(slowing[9] as Pt).x, ...tail.map((p) => p.x)];
    for (let i = 1; i < xs.length; i++)
      expect(xs[i] as number).toBeGreaterThanOrEqual((xs[i - 1] as number) - 1e-6);
  });

  it('returns nothing when off, too short, or without look-ahead, and caps the reach', () => {
    expect(predictTail(line(10, 1), 'off', 40, 0)).toEqual([]);
    expect(predictTail(line(1, 1), 'velocity', 40, 0)).toEqual([]);
    expect(predictTail(line(10, 1), 'velocity', 0, 0)).toEqual([]);
    expect(predictTail(line(10, 1), 'native', 40, 0)).toEqual([]);
    const fast = predictTail(line(10, 50), 'velocity', 120, 0);
    const last = line(10, 50)[9] as Pt;
    const end = fast[fast.length - 1] as Pt;
    expect(Math.hypot(end.x - last.x, end.y - last.y)).toBeLessThanOrEqual(MAX_REACH + 1e-6);
  });
});

describe('stroke builder', () => {
  const settings = { ...DEFAULT_SETTINGS, smooth: 'ema' as const, smoothAmount: 0.6 };

  it('adds samples while drawing and finishes on the last raw point', () => {
    const b = createStrokeBuilder(settings, '#ffffff');
    for (const p of line(12, 1, 0.3)) b.add(p);
    b.end();
    const last = b.stroke.samples[b.stroke.samples.length - 1] as Pt;
    const raw = b.raw[b.raw.length - 1] as Pt;
    expect(last.x).toBeCloseTo(raw.x, 3);
    expect(last.y).toBeCloseTo(raw.y, 3);
  });

  it('a single click still makes a sample, so it can be drawn as a dot', () => {
    const b = createStrokeBuilder(settings, '#fff');
    b.add(pt(20, 20, 0));
    b.end();
    expect(b.stroke.samples.length).toBeGreaterThanOrEqual(1);
  });

  it('speed width gets thinner as the pointer gets faster', () => {
    const b = createStrokeBuilder(
      { ...settings, widthBy: 'speed', interp: 'off', smooth: 'off' },
      '#fff',
    );
    for (let i = 0; i < 20; i++) b.add(pt(i, 0, i * 8));
    const slow = (b.control.at(-1) as Pt).p;
    for (let i = 0; i < 20; i++) b.add(pt(20 + i * 40, 0, 160 + i * 8));
    expect((b.control.at(-1) as Pt).p).toBeLessThan(slow);
  });

  it('pressure width follows the device and fixed width ignores it', () => {
    const press = createStrokeBuilder(
      { ...settings, widthBy: 'pressure', smooth: 'off', interp: 'off' },
      '#fff',
    );
    press.add(pt(0, 0, 0, 0.2));
    expect((press.control[0] as Pt).p).toBeCloseTo(0.2);
    const fixed = createStrokeBuilder(
      { ...settings, widthBy: 'fixed', smooth: 'off', interp: 'off' },
      '#fff',
    );
    fixed.add(pt(0, 0, 0, 0.2));
    expect((fixed.control[0] as Pt).p).toBe(1);
  });

  it('the eraser always has full opacity, and widthOf scales between min and full size', () => {
    const b = createStrokeBuilder({ ...settings, tool: 'eraser', opacity: 0.3 }, '#000');
    expect(b.stroke.opacity).toBe(1);
    expect(widthOf({ size: 10, widthMin: 0.2 }, 0)).toBeCloseTo(2);
    expect(widthOf({ size: 10, widthMin: 0.2 }, 1)).toBe(10);
  });

  it('tail uses the native points for the native kind and none when prediction is off', () => {
    const native = [pt(5, 5, 1)];
    const b = createStrokeBuilder({ ...settings, predict: 'native' }, '#fff');
    expect(b.tail(native)).toBe(native);
    const off = createStrokeBuilder({ ...settings, predict: 'off' }, '#fff');
    for (const p of line(10, 1)) off.add(p);
    expect(off.tail()).toEqual([]);
  });
});

describe('history', () => {
  const stroke = (n: number): Stroke => ({
    tool: 'pen',
    color: '#fff',
    size: 4,
    opacity: 1,
    widthMin: 0.2,
    samples: [pt(n, n, n)],
  });

  it('undo and redo move strokes, and a new stroke drops the redo list', () => {
    let h = commit(commit(EMPTY_HISTORY, { kind: 'stroke', stroke: stroke(1) }), {
      kind: 'stroke',
      stroke: stroke(2),
    });
    expect(visibleStrokes(h)).toHaveLength(2);
    h = undo(h);
    expect(visibleStrokes(h)).toHaveLength(1);
    h = redo(h);
    expect(visibleStrokes(h)).toHaveLength(2);
    h = commit(undo(h), { kind: 'stroke', stroke: stroke(3) });
    expect(h.undone).toHaveLength(0);
    expect(redo(h)).toBe(h);
  });

  it('clear hides earlier strokes and can be undone', () => {
    let h = commit(EMPTY_HISTORY, { kind: 'stroke', stroke: stroke(1) });
    h = commit(h, { kind: 'clear' });
    h = commit(h, { kind: 'stroke', stroke: stroke(2) });
    expect(visibleStrokes(h).map((s) => s.samples[0]?.x)).toEqual([2]);
    h = undo(undo(h));
    expect(visibleStrokes(h).map((s) => s.samples[0]?.x)).toEqual([1]);
  });

  it('undo on an empty history changes nothing', () => {
    expect(undo(EMPTY_HISTORY)).toBe(EMPTY_HISTORY);
  });
});

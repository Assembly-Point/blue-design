import { describe, expect, it } from 'vitest';
import {
  berryRipeness,
  FARM_FIELDS,
  fieldFeatures,
  hexOrchard,
  orchardDensity,
  orchardLayout,
  PIE_PERIOD,
  pieBake,
  pieBerryFall,
  pieLattice,
  ripenColor,
  ripeStage,
  seasonLoop,
  thinSpots,
} from './berries';
import { projectFeatures } from './geo';
import { parseColor } from './tokens';

describe('ripenColor', () => {
  it('runs from green to deep blue and clamps', () => {
    const green = parseColor(ripenColor(0)) ?? [0, 0, 0];
    const blue = parseColor(ripenColor(1)) ?? [0, 0, 0];
    expect(green[1]).toBeGreaterThan(green[2]);
    expect(blue[2]).toBeGreaterThan(blue[0]);
    expect(ripenColor(-3)).toBe(ripenColor(0));
    expect(ripenColor(9)).toBe(ripenColor(1));
  });
  it('passes through a red stage on the way', () => {
    const red = parseColor(ripenColor(0.28)) ?? [0, 0, 0];
    expect(red[0]).toBeGreaterThan(red[1]);
    expect(ripeStage(0.1)).toBe('green');
    expect(ripeStage(0.4)).toBe('red');
    expect(ripeStage(0.9)).toBe('blue');
  });
});

describe('berryRipeness', () => {
  it('is all green at 0 and all ripe at 1, whatever the offset', () => {
    for (const o of [0, 0.5, 1]) {
      expect(berryRipeness(0, o)).toBe(0);
      expect(berryRipeness(1, o)).toBeCloseTo(1);
    }
  });
  it('lets an early berry lead a late one in between', () => {
    expect(berryRipeness(0.5, 0)).toBeGreaterThan(berryRipeness(0.5, 1));
  });
  it('seasonLoop rises then holds, and loops', () => {
    expect(seasonLoop(0)).toBe(0);
    expect(seasonLoop(16 * 0.9)).toBe(1);
    expect(seasonLoop(16)).toBe(0);
  });
});

describe('the farm fields', () => {
  it('has the six fields with a positive yield', () => {
    expect(FARM_FIELDS).toHaveLength(6);
    for (const f of FARM_FIELDS) expect(f.yieldT).toBeGreaterThan(0);
  });
  it('works the yield out from bushes and variety', () => {
    // 4800 Bluecrop bushes at 6 kg each
    expect(FARM_FIELDS.find((f) => f.id === 'f1')?.yieldT).toBeCloseTo(28.8);
  });
  it('projects to one polygon per field, tallest where the yield is highest', () => {
    const out = projectFeatures(fieldFeatures(), 6, 1.4);
    expect(out).toHaveLength(6);
    const tallest = [...out].sort((a, b) => b.height - a.height)[0];
    expect(tallest?.id).toBe('f1');
  });
  it('keeps the plots apart so no two fields overlap on the map', () => {
    const out = projectFeatures(fieldFeatures(), 6, 1.4);
    const box = (f: (typeof out)[number]) => {
      const pts = f.local.flat();
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] as const;
    };
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const [a0, a1, b0, b1] = box(out[i] as (typeof out)[number]);
        const [c0, c1, d0, d1] = box(out[j] as (typeof out)[number]);
        const apart = a1 < c0 || c1 < a0 || b1 < d0 || d1 < b0;
        expect(apart).toBe(true);
      }
    }
  });
});

describe('orchard layout', () => {
  it('has rows x perRow bushes, deterministic, centred', () => {
    const a = orchardLayout(10, 20);
    expect(a).toHaveLength(200);
    expect(orchardLayout(10, 20)).toEqual(a);
    const xs = a.map((s) => s.x);
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(0);
  });
  it('thins evenly and never empties', () => {
    const a = orchardLayout(10, 20);
    expect(thinSpots(a, 1)).toBe(a);
    const half = thinSpots(a, 0.5);
    expect(half.length).toBe(100);
    expect(orchardDensity(0.1)).toBeGreaterThanOrEqual(0.35);
    expect(orchardDensity(3)).toBe(1);
  });
  it('gives every hex cell a yield in 0..1', () => {
    for (const c of hexOrchard(4)) {
      expect(c.yield).toBeGreaterThan(0);
      expect(c.yield).toBeLessThanOrEqual(1);
    }
  });
});

describe('pie timeline', () => {
  it('drops berries one after another, all in before the lattice starts', () => {
    expect(pieBerryFall(0, 10, 64)).toBe(0);
    expect(pieBerryFall(1, 0, 64)).toBeGreaterThan(pieBerryFall(1, 20, 64));
    expect(pieBerryFall(4.6, 63, 64)).toBe(1);
  });
  it('lays the lattice after the berries and bakes after the lattice', () => {
    expect(pieLattice(4, 0, 6)).toBe(0);
    expect(pieLattice(8, 5, 6)).toBe(1);
    expect(pieBake(7)).toBe(0);
    expect(pieBake(11)).toBe(1);
  });
  it('restarts: the next loop begins empty', () => {
    expect(pieBerryFall(PIE_PERIOD + 0.01, 0, 64)).toBeLessThan(0.05);
    expect(pieBake(PIE_PERIOD + 1)).toBe(0);
  });
});

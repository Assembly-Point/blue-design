import { describe, expect, it } from 'vitest';
import { QualityAdvisor } from './advisor';
import { layoutFlame, percentile, selfTimes, summarize } from './perf';
import { DEFAULT_PREFS, isDefaultPrefs, parsePrefs, probeTier, resolveQuality } from './quality';

const L = ['high', 'medium', 'low'];

describe('QualityAdvisor', () => {
  it('waits for the 4 s sustain gate', () => {
    const a = new QualityAdvisor({ ladder: L });
    expect(a.sample(0, 20)).toBeNull();
    expect(a.sample(3999, 20)).toBeNull();
    expect(a.sample(4000, 20)?.to).toBe('medium');
  });
  it('resets the gate when fps recovers', () => {
    const a = new QualityAdvisor({ ladder: L });
    a.sample(0, 20);
    a.sample(3000, 60);
    expect(a.sample(5000, 20)).toBeNull();
    expect(a.sample(9000, 20)).not.toBeNull();
  });
  it('rate limits to one change per 45 s', () => {
    const a = new QualityAdvisor({ ladder: L });
    a.sample(0, 20);
    expect(a.sample(4000, 20)).not.toBeNull();
    a.sample(4001, 20);
    expect(a.sample(10000, 20)).toBeNull();
    expect(a.cooldownLeft(10000)).toBe(39);
    a.sample(48999, 20);
    expect(a.sample(52999, 20)?.to).toBe('low');
  });
  it('stops at the lowest rung', () => {
    const a = new QualityAdvisor({ ladder: L, initial: 'low' });
    a.sample(0, 5);
    expect(a.sample(9000, 5)).toBeNull();
  });
  it('undo restores the previous level and restarts the cooldown', () => {
    const a = new QualityAdvisor({ ladder: L });
    a.sample(0, 20);
    a.sample(4000, 20);
    expect(a.level).toBe('medium');
    expect(a.undo(4500)).toBe(true);
    expect(a.level).toBe('high');
    a.sample(5000, 20);
    expect(a.sample(9500, 20)).toBeNull();
    expect(a.undo(5000)).toBe(false);
  });
  it('ignores a zero fps reading (paused tab)', () => {
    const a = new QualityAdvisor({ ladder: L });
    a.sample(0, 0);
    expect(a.sample(9000, 0)).toBeNull();
  });
});

describe('perf stats', () => {
  const f = (ms: number) => ({ t: 0, ms, spans: [] });
  it('summarises', () => {
    const s = summarize([f(10), f(10), f(40)], 16.7);
    expect(s.worstMs).toBe(40);
    expect(s.overBudget).toBeCloseTo(1 / 3);
    expect(s.fps).toBeCloseTo(50);
    expect(summarize([]).frames).toBe(0);
  });
  it('computes percentiles', () => {
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.95)).toBe(10);
    expect(percentile([], 0.5)).toBe(0);
  });
  it('lays out and drops tiny spans', () => {
    const b = layoutFlame(
      [
        { name: 'frame', start: 0, dur: 10, depth: 0 },
        { name: 'tiny', start: 1, dur: 0.01, depth: 1 },
        { name: 'draw', start: 2, dur: 5, depth: 1 },
      ],
      10,
    );
    expect(b.map((x) => x.name)).toEqual(['frame', 'draw']);
    expect(b[1]).toMatchObject({ x: 0.2, w: 0.5 });
  });
  it('computes self time', () => {
    const t = selfTimes([
      { name: 'frame', start: 0, dur: 10, depth: 0 },
      { name: 'draw', start: 2, dur: 5, depth: 1 },
    ]);
    expect(t[0]).toEqual({ name: 'frame', ms: 5 });
  });
});

describe('graphics quality', () => {
  it('probes tiers with reasons', () => {
    expect(probeTier({ renderer: 'SwiftShader' }).tier).toBe('low');
    expect(probeTier({ deviceMemory: 2 }).tier).toBe('low');
    expect(probeTier({ renderer: 'NVIDIA GeForce RTX 4070', deviceMemory: 8 }).tier).toBe('high');
    expect(probeTier({}).tier).toBe('medium');
  });
  it('auto uses the probe and overrides win per key', () => {
    const probed = { tier: 'high' as const, reason: 'discrete GPU' };
    const r = resolveQuality(
      { preset: 'auto', overrides: { ...DEFAULT_PREFS.overrides, shadows: false, resolution: 1 } },
      probed,
    );
    expect(r.settings.shadows).toBe(false);
    expect(r.settings.resolution).toBe(1);
    expect(r.settings.antialias).toBe(true);
    expect(r.overridden.sort()).toEqual(['resolution', 'shadows']);
    expect(r.reason).toBe('discrete GPU');
  });
  it('a manual preset ignores the probe', () => {
    const r = resolveQuality({ ...DEFAULT_PREFS, preset: 'low' }, { tier: 'high', reason: 'x' });
    expect(r.tier).toBe('low');
    expect(r.settings.shadows).toBe(false);
  });
  it('parses stored prefs defensively', () => {
    expect(parsePrefs('nope')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs(JSON.stringify({ preset: 'bogus', overrides: { fpsCap: 77 } }))).toEqual(
      DEFAULT_PREFS,
    );
    expect(
      parsePrefs(JSON.stringify({ preset: 'high', overrides: { fpsCap: 30 } })).overrides.fpsCap,
    ).toBe(30);
    expect(isDefaultPrefs(DEFAULT_PREFS)).toBe(true);
  });
});

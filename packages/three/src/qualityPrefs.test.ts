import { describe, expect, it } from 'vitest';
import { QUALITY_PRESETS } from './quality';
import {
  ADVISOR_START,
  advise,
  applyPrefs,
  DEFAULT_PREFS,
  GAP_MS,
  normalizePrefs,
  PREFS_VERSION,
  parseStored,
  SLOW_MS,
  SUSTAIN_MS,
  serializePrefs,
} from './qualityPrefs';

describe('persistence', () => {
  it('round-trips through the versioned envelope', () => {
    const prefs = {
      ...DEFAULT_PREFS,
      preset: 'ultra' as const,
      ao: 'off' as const,
      resolution: 1.5 as const,
    };
    expect(parseStored(serializePrefs(prefs))).toEqual(prefs);
  });
  it('drops another version, garbage and nothing', () => {
    expect(parseStored(JSON.stringify({ v: PREFS_VERSION + 1, prefs: { preset: 'low' } }))).toEqual(
      DEFAULT_PREFS,
    );
    expect(parseStored('not json')).toEqual(DEFAULT_PREFS);
    expect(parseStored(null)).toEqual(DEFAULT_PREFS);
  });
  it('falls back per key on unknown values', () => {
    expect(normalizePrefs({ preset: 'insane', aa: 'smaa', resolution: 9 })).toEqual({
      ...DEFAULT_PREFS,
      aa: 'smaa',
    });
  });
});

describe('applyPrefs', () => {
  it('auto keeps the probed tier unchanged', () => {
    expect(applyPrefs(QUALITY_PRESETS.high, DEFAULT_PREFS)).toMatchObject({
      tier: 'high',
      shadows: true,
      ao: true,
      aa: 'smaa',
    });
  });
  it('a preset replaces the probed tier', () => {
    const q = applyPrefs(QUALITY_PRESETS.high, { ...DEFAULT_PREFS, preset: 'low' });
    expect(q.tier).toBe('low');
    expect(q.shadows).toBe(false);
    expect(q.reason).toBe('user-low');
  });
  it('per-key overrides win over the tier', () => {
    const q = applyPrefs(QUALITY_PRESETS.low, {
      ...DEFAULT_PREFS,
      ao: 'on',
      aa: 'msaa',
      shadows: 'on',
    });
    expect(q).toMatchObject({ ao: true, antialias: true, shadows: true });
    expect(q.aoSamples).toBeGreaterThanOrEqual(8);
    expect(applyPrefs(QUALITY_PRESETS.ultra, { ...DEFAULT_PREFS, ao: 'off' }).aoSamples).toBe(0);
  });
  it('resolution caps the pixel ratio', () => {
    expect(applyPrefs(QUALITY_PRESETS.high, { ...DEFAULT_PREFS, resolution: 0.75 }).dpr).toEqual([
      0.75, 0.75,
    ]);
    expect(applyPrefs(QUALITY_PRESETS.high, { ...DEFAULT_PREFS, resolution: 1.5 }).dpr).toEqual([
      1, 1.5,
    ]);
  });
});

describe('fps advisor', () => {
  const slow = SLOW_MS + 10;
  it('stays quiet until slowness is sustained', () => {
    let s = ADVISOR_START;
    let r = advise(s, slow, 1000, 'high');
    expect(r.step).toBe(false);
    s = r.state;
    r = advise(s, slow, 1000 + SUSTAIN_MS - 1, 'high');
    expect(r.step).toBe(false);
    r = advise(r.state, slow, 1000 + SUSTAIN_MS, 'high');
    expect(r.step).toBe(true);
  });
  it('a fast frame resets the clock', () => {
    let r = advise(ADVISOR_START, slow, 0, 'high');
    r = advise(r.state, 10, 3000, 'high');
    expect(r.state.slowSince).toBeNull();
    r = advise(r.state, slow, 3100, 'high');
    expect(advise(r.state, slow, 3100 + SUSTAIN_MS - 1, 'high').step).toBe(false);
  });
  it('speaks at most once per gap and never below low', () => {
    let r = advise(ADVISOR_START, slow, 0, 'ultra');
    r = advise(r.state, slow, SUSTAIN_MS, 'ultra');
    expect(r.step).toBe(true);
    let t = SUSTAIN_MS;
    r = advise(r.state, slow, t + 1, 'high');
    r = advise(r.state, slow, t + 1 + SUSTAIN_MS, 'high');
    expect(r.step).toBe(false);
    t += GAP_MS;
    // Still slow since before the gap ended: the first slow frame after the gap may step down.
    expect(advise(r.state, slow, t + 1, 'high').step).toBe(true);
    expect(advise(ADVISOR_START, 999, 0, 'low').step).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { formatDuration, nextRate, percentOf, remainingMs } from './progress-eta';

describe('remainingMs', () => {
  it('says estimating (null) with no samples yet', () => {
    expect(remainingMs(0, 29, null)).toBeNull();
  });
  it('gives 10 s for 10 of 20 items done at 1 item per second', () => {
    const rate = nextRate(nextRate(null, 0, 0), 10, 10_000).rate;
    expect(remainingMs(10, 20, rate)).toBe(10_000);
  });
  it('is 0 when the job is complete', () => {
    expect(remainingMs(29, 29, null)).toBe(0);
  });
  it('is null when the rate is zero (no progress)', () => {
    expect(remainingMs(3, 29, 0)).toBeNull();
  });
});

describe('nextRate smoothing', () => {
  it('starts with no rate and gives the first measured rate on the second sample', () => {
    const first = nextRate(null, 0, 0);
    expect(first.rate).toBeNull();
    expect(nextRate(first, 4, 2000).rate).toBeCloseTo(0.002, 6);
  });
  it('does not jump when one step is much slower than the rest', () => {
    let state = nextRate(null, 0, 0);
    for (let i = 1; i <= 10; i++) state = nextRate(state, i, i * 1000);
    const steady = state.rate as number;
    const slowStep = nextRate(state, 10, 20_000); // 1 item in 10 s, instead of 1 s
    const instantSlow = 1 / 10_000;
    expect(slowStep.rate).toBeGreaterThan(instantSlow);
    expect(steady - (slowStep.rate as number)).toBeLessThan(steady - instantSlow);
    expect((slowStep.rate as number) / steady).toBeGreaterThan(0.7);
  });
  it('resets when the value goes backwards (job restarted)', () => {
    const state = nextRate(nextRate(null, 0, 0), 5, 1000);
    expect(nextRate(state, 2, 2000)).toEqual({ value: 2, atMs: 2000, rate: null });
  });
  it('keeps the previous state when no time has passed', () => {
    const state = nextRate(nextRate(null, 0, 0), 5, 1000);
    expect(nextRate(state, 6, 1000)).toBe(state);
  });
});

describe('formatDuration', () => {
  it('shows seconds, rounded up, never 0 s', () => {
    expect(formatDuration(10_000)).toBe('10 s');
    expect(formatDuration(1)).toBe('1 s');
    expect(formatDuration(9_200)).toBe('10 s');
  });
  it('shows minutes and seconds', () => {
    expect(formatDuration(125_000)).toBe('2 min 5 s');
    expect(formatDuration(120_000)).toBe('2 min');
  });
  it('shows hours and minutes', () => {
    expect(formatDuration(3_780_000)).toBe('1 h 3 min');
    expect(formatDuration(7_200_000)).toBe('2 h');
  });
});

describe('percentOf', () => {
  it('computes and clamps the share done', () => {
    expect(percentOf(0, 29)).toBe(0);
    expect(percentOf(10, 20)).toBe(50);
    expect(percentOf(30, 20)).toBe(100);
    expect(percentOf(5, 0)).toBe(0);
  });
});

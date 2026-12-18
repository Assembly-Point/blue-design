import { describe, expect, it } from 'vitest';
import { msg } from './catalog';
import {
  barPercent,
  barTone,
  clampPercent,
  type LinkState,
  lastActivityLabel,
  linkTransition,
  retryDelay,
} from './reconnect-model';

describe('retryDelay', () => {
  it('doubles each attempt from 1 s and stops at 30 s', () => {
    const schedule = [0, 1, 2, 3, 4, 5, 6].map(retryDelay);
    expect(schedule).toEqual([1000, 2000, 4000, 8000, 16000, 30000, 30000]);
  });

  it('treats a negative attempt as the first one', () => {
    expect(retryDelay(-3)).toBe(1000);
  });
});

describe('linkTransition', () => {
  it('goes offline, then reconnecting while retries fail, then online', () => {
    const steps: [LinkState, 'offline' | 'retry' | 'failed' | 'online'][] = [
      ['online', 'offline'],
      ['offline', 'retry'],
      ['reconnecting', 'failed'],
      ['reconnecting', 'online'],
    ];
    const results = steps.map(([from, event]) => linkTransition(from, event));
    expect(results).toEqual(['offline', 'reconnecting', 'reconnecting', 'online']);
  });

  it('ignores a retry while the link is already online', () => {
    expect(linkTransition('online', 'retry')).toBe('online');
  });
});

describe('clampPercent and barPercent', () => {
  it('keeps percentages between 0 and 100', () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(140)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
    expect(clampPercent(42)).toBe(42);
  });

  it('turns a value and its maximum into a clamped percentage', () => {
    expect(barPercent(8, 16)).toBe(50);
    expect(barPercent(20, 16)).toBe(100);
    expect(barPercent(1, 0)).toBe(0);
  });
});

describe('barTone', () => {
  it('switches colour family at the warn and danger thresholds', () => {
    expect(barTone(69)).toBe('ok');
    expect(barTone(70)).toBe('warn');
    expect(barTone(89)).toBe('warn');
    expect(barTone(90)).toBe('danger');
    expect(barTone(250)).toBe('danger');
  });
});

describe('lastActivityLabel', () => {
  const now = Date.UTC(2026, 11, 18, 12, 0, 0);

  it('says just now for 7 seconds in both languages', () => {
    expect(lastActivityLabel(now - 7_000, now, 'fr')).toBe(msg('Feedback.Bell.Time.JustNow', 'fr'));
    expect(lastActivityLabel(now - 7_000, now, 'en')).toBe(msg('Feedback.Bell.Time.JustNow', 'en'));
  });

  it('gives a relative minute count for 2 minutes in French and English', () => {
    expect(lastActivityLabel(now - 120_000, now, 'fr')).toBe('il y a 2 minutes');
    expect(lastActivityLabel(now - 120_000, now, 'en')).toBe('2 minutes ago');
  });
});

import { describe, expect, it } from 'vitest';
import { splashBarPercent } from './splash-math';

describe('splash bar', () => {
  it('is indeterminate when progress is unknown', () => {
    expect(splashBarPercent(undefined)).toBeNull();
  });
  it('maps known progress to a clamped percentage', () => {
    expect(splashBarPercent(0)).toBe(0);
    expect(splashBarPercent(0.333)).toBe(33);
    expect(splashBarPercent(1)).toBe(100);
    expect(splashBarPercent(-2)).toBe(0);
    expect(splashBarPercent(7)).toBe(100);
    expect(splashBarPercent(Number.NaN)).toBe(0);
  });
});

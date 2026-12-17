import { describe, expect, it } from 'vitest';
import { sliderPercent } from './sliderMath';

describe('sliderPercent', () => {
  it('maps the value onto 0 to 100 within the range', () => {
    expect(sliderPercent(0, 0, 100)).toBe(0);
    expect(sliderPercent(25, 0, 100)).toBe(25);
    expect(sliderPercent(0.5, 0, 1)).toBe(50);
    expect(sliderPercent(100, 0, 100)).toBe(100);
  });

  it('clamps values outside the range', () => {
    expect(sliderPercent(-5, 0, 100)).toBe(0);
    expect(sliderPercent(150, 0, 100)).toBe(100);
  });

  it('handles a negative minimum', () => {
    expect(sliderPercent(0, -10, 10)).toBe(50);
  });

  it('reads as 0 for a degenerate or non-finite input', () => {
    expect(sliderPercent(5, 10, 10)).toBe(0);
    expect(sliderPercent(5, 10, 0)).toBe(0);
    expect(sliderPercent(Number.NaN, 0, 100)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import { fitScale, MIN_LABEL_SCALE } from './buttonFit';

describe('fitScale', () => {
  it('keeps the label at full size when it already fits', () => {
    expect(fitScale(100, 120)).toBe(1);
    expect(fitScale(100, 100)).toBe(1);
  });

  it('shrinks a longer label in proportion to the space it has', () => {
    expect(fitScale(200, 180)).toBe(0.9);
  });

  it('never shrinks below the readable floor, so the rest is truncated', () => {
    expect(fitScale(200, 50)).toBe(MIN_LABEL_SCALE);
    expect(fitScale(200, 0)).toBe(MIN_LABEL_SCALE);
  });

  it('treats a label without a measured width as fitting', () => {
    expect(fitScale(0, 50)).toBe(1);
  });
});

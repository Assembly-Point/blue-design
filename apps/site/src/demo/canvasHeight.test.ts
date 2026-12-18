import { describe, expect, it } from 'vitest';
import { canvasHeight } from './canvasHeight';

describe('canvasHeight', () => {
  it('takes 60 percent of a phone viewport', () => {
    expect(canvasHeight(844)).toBeGreaterThanOrEqual(Math.round(844 * 0.6));
  });
  it('never drops below the minimum on a short window', () => {
    expect(canvasHeight(300)).toBe(420);
  });
});

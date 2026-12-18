import { describe, expect, it } from 'vitest';
import { canvasHeight } from './canvasHeight';

describe('canvasHeight', () => {
  it('takes 60 percent of a phone viewport', () => {
    expect(canvasHeight(844)).toBeGreaterThanOrEqual(Math.round(844 * 0.6));
  });
  it('keeps at least 55 percent of a 900 px desktop viewport', () => {
    expect(canvasHeight(900)).toBeGreaterThanOrEqual(Math.round(900 * 0.55));
  });
  it('never drops below the minimum on a short window', () => {
    expect(canvasHeight(300)).toBe(420);
  });
});

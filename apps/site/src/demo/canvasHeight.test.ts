import { describe, expect, it } from 'vitest';
import { canvasHeight, fillCanvasHeight } from './canvasHeight';

describe('canvasHeight', () => {
  it('takes 60 percent of a phone viewport', () => {
    expect(canvasHeight(844)).toBeGreaterThanOrEqual(Math.round(844 * 0.6));
  });
  it('never drops below the minimum on a short window', () => {
    expect(canvasHeight(300)).toBe(420);
  });
});

describe('fillCanvasHeight', () => {
  it('takes the viewport height left under the top, the toolbar and the dock', () => {
    // 1400 - 150 (top) - 120 (toolbar) - 250 (dock) - 40 (page bottom) = 840
    expect(fillCanvasHeight(1400, 150, 250)).toBe(840);
  });
  it('never drops below 480 px on a short window', () => {
    expect(fillCanvasHeight(700, 300, 300)).toBe(480);
  });
});

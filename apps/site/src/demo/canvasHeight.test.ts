import { describe, expect, it } from 'vitest';
import { DOCK_CHROME_PX, graphSplit, MIN_DOCK_PX } from './canvasHeight';

describe('graphSplit', () => {
  it('gives the dock at least its minimum body on a short space', () => {
    const s = graphSplit(460);
    expect(s.dock).toBeGreaterThanOrEqual(MIN_DOCK_PX + DOCK_CHROME_PX);
    expect(s.canvas + s.dock).toBe(s.total);
  });
  it('keeps at least half of the space for the canvas', () => {
    for (const avail of [600, 900]) {
      const s = graphSplit(avail);
      expect(s.canvas).toBeGreaterThanOrEqual(s.total / 2);
    }
  });
  it('gives the canvas 60 percent of a tall space', () => {
    expect(graphSplit(1000).canvas).toBe(600);
  });
});

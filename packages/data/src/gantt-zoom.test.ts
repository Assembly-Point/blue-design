import { describe, expect, it } from 'vitest';
import {
  anchoredScrollLeft,
  clampDayPx,
  fitDayPx,
  GANTT_MAX_DAY_PX,
  thirdScrollLeft,
  zoomForPx,
} from './gantt-model';

describe('gantt opening scroll', () => {
  it('puts today about a third from the left of the viewport', () => {
    expect(thirdScrollLeft(600, 300, 2000)).toBe(500);
  });

  it('never scrolls before the start', () => {
    expect(thirdScrollLeft(50, 300, 2000)).toBe(0);
  });

  it('never scrolls past the end of the chart', () => {
    expect(thirdScrollLeft(1900, 300, 2000)).toBe(1700);
  });

  it('does not scroll when the whole chart fits', () => {
    expect(thirdScrollLeft(400, 900, 800)).toBe(0);
  });
});

describe('gantt zoom helpers', () => {
  it('fits the whole range into the visible width', () => {
    expect(fitDayPx(500, 10)).toBe(50);
    expect(fitDayPx(0, 10)).toBe(0);
  });

  it('never zooms out past the fit width or in past the maximum', () => {
    expect(clampDayPx(2, 10)).toBe(10);
    expect(clampDayPx(500, 10)).toBe(GANTT_MAX_DAY_PX);
    expect(clampDayPx(30, 10)).toBe(30);
  });

  it('keeps the day under the anchor at the same screen position when zooming', () => {
    const labelWidth = 180;
    const anchorX = 400;
    const scrollLeft = 250;
    const before = (scrollLeft + anchorX - labelWidth) / 16;
    const next = anchoredScrollLeft(scrollLeft, anchorX, labelWidth, 16, 40);
    expect((next + anchorX - labelWidth) / 40).toBeCloseTo(before, 9);
  });

  it('zooming out and back in around the same anchor returns the same scroll position', () => {
    const out = anchoredScrollLeft(120, 300, 180, 40, 20);
    expect(anchoredScrollLeft(out, 300, 180, 20, 40)).toBeCloseTo(120, 9);
  });

  it('names the preset closest to the current day width', () => {
    expect(zoomForPx(40)).toBe('day');
    expect(zoomForPx(19)).toBe('week');
    expect(zoomForPx(6)).toBe('month');
  });
});

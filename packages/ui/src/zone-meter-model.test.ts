import { describe, expect, it } from 'vitest';
import { hasMoved, meterLevelOf, positionOf, zoneBox } from './zone-meter-model';

describe('positionOf', () => {
  it('places a value as a percent of the scale and clamps outside it', () => {
    expect(positionOf(25, 0, 100)).toBe(25);
    expect(positionOf(-5, 0, 100)).toBe(0);
    expect(positionOf(500, 0, 100)).toBe(100);
    expect(positionOf(15, 10, 20)).toBe(50);
  });
  it('puts everything at 0 on a flat or broken scale', () => {
    expect(positionOf(5, 3, 3)).toBe(0);
    expect(positionOf(Number.NaN, 0, 10)).toBe(0);
  });
});

describe('zoneBox', () => {
  it('gives left and width, clamped to the scale', () => {
    expect(zoneBox([20, 60], 0, 100)).toEqual({ left: 20, width: 40 });
    expect(zoneBox([-50, 30], 0, 100)).toEqual({ left: 0, width: 30 });
  });
  it('accepts a reversed range and drops an empty or missing one', () => {
    expect(zoneBox([60, 20], 0, 100)).toEqual({ left: 20, width: 40 });
    expect(zoneBox([40, 40], 0, 100)).toBeNull();
    expect(zoneBox([150, 200], 0, 100)).toBeNull();
    expect(zoneBox(undefined, 0, 100)).toBeNull();
  });
});

describe('meterLevelOf', () => {
  const good = [40, 60] as const;
  const warn = [20, 80] as const;
  it('is good in the good zone, warn in the wider warning zone, bad outside both', () => {
    expect(meterLevelOf(50, good, warn)).toBe('good');
    expect(meterLevelOf(30, good, warn)).toBe('warn');
    expect(meterLevelOf(10, good, warn)).toBe('bad');
  });
  it('is neutral when no zone says what good looks like', () => {
    expect(meterLevelOf(10)).toBe('neutral');
  });
  it('treats the edges as inside', () => {
    expect(meterLevelOf(40, good)).toBe('good');
    expect(meterLevelOf(60, good)).toBe('good');
  });
});

describe('hasMoved', () => {
  it('shows the ghost only after a visible move', () => {
    expect(hasMoved(undefined, 50, 0, 100)).toBe(false);
    expect(hasMoved(49, 50, 0, 100)).toBe(false);
    expect(hasMoved(10, 50, 0, 100)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { axisDomain, axisTicks, placeLabels, project, readingOrder } from './scatterModel';

describe('axisDomain', () => {
  it('log spans whole decades and ignores zero and negatives', () => {
    expect(axisDomain([0, -3, 42, 3_100], 'log')).toEqual([10, 10_000]);
  });
  it('log with one decade still has a span', () => {
    expect(axisDomain([100], 'log')).toEqual([100, 1000]);
  });
  it('linear starts at 0 and ends on a nice tick', () => {
    expect(axisDomain([12, 87], 'linear')).toEqual([0, 100]);
  });
  it('linear hugs a narrow range far from 0', () => {
    expect(axisDomain([4.5, 4.62, 5], 'linear')).toEqual([4.5, 5]);
  });
  it('time pads both ends by 3%', () => {
    expect(axisDomain([0, 1000], 'time')).toEqual([-30, 1030]);
  });
  it('empty data gives a drawable domain', () => {
    expect(axisDomain([], 'linear')).toEqual([0, 1]);
    expect(axisDomain([], 'log')).toEqual([1, 10]);
  });
});

describe('project', () => {
  it('log puts each decade an equal distance apart', () => {
    expect(project(100, [10, 1000], 'log')).toBeCloseTo(0.5);
    expect(project(0, [10, 1000], 'log')).toBe(0);
  });
  it('linear maps lo to 0 and hi to 1', () => {
    expect(project(25, [0, 100], 'linear')).toBe(0.25);
  });
});

describe('axisTicks', () => {
  it('log ticks are the decades', () => {
    expect(axisTicks([10, 10_000], 'log')).toEqual([10, 100, 1000, 10_000]);
  });
  it('time ticks split the span evenly', () => {
    expect(axisTicks([0, 100], 'time', 4)).toEqual([0, 25, 50, 75, 100]);
  });
  it('linear ticks stay inside the domain', () => {
    expect(axisTicks([0, 100], 'linear')).toEqual([0, 20, 40, 60, 80, 100]);
  });
});

describe('placeLabels', () => {
  it('moves a second label off the first one', () => {
    const [a, b] = placeLabels(
      [
        { px: 10, py: 50, r: 5, w: 40 },
        { px: 12, py: 52, r: 5, w: 40 },
      ],
      400,
    );
    expect(a).toEqual({ x: 19, y: 50, anchor: 'start' });
    expect(b?.y).not.toBe(52);
    expect(Math.abs((b?.y ?? 0) - (a?.y ?? 0))).toBeGreaterThanOrEqual(14);
  });
  it('flips a label left when it would run past the edge', () => {
    expect(placeLabels([{ px: 390, py: 50, r: 5, w: 40 }], 400)[0]).toEqual({
      x: 381,
      y: 50,
      anchor: 'end',
    });
  });
  it('drops a label with no free slot', () => {
    const crowd = Array.from({ length: 8 }, () => ({ px: 10, py: 100, r: 5, w: 40 }));
    const placed = placeLabels(crowd, 400);
    expect(placed.filter(Boolean)).toHaveLength(7);
    expect(placed[7]).toBeNull();
  });
});

describe('readingOrder', () => {
  it('goes left to right, higher first on a tie', () => {
    expect(
      readingOrder([
        { x: 3, y: 1 },
        { x: 1, y: 1 },
        { x: 1, y: 9 },
      ]),
    ).toEqual([2, 1, 0]);
  });
});

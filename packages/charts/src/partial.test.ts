import { describe, expect, it } from 'vitest';
import { partialIndex, splitPartial } from './partial';

describe('partialIndex', () => {
  it('keeps an index inside the data', () => {
    expect(partialIndex(12, 11)).toBe(11);
    expect(partialIndex(12, 0)).toBe(0);
  });
  it('treats missing, out of range or fractional values as all final', () => {
    expect(partialIndex(12, undefined)).toBe(-1);
    expect(partialIndex(12, 12)).toBe(-1);
    expect(partialIndex(12, -1)).toBe(-1);
    expect(partialIndex(12, 2.5)).toBe(-1);
  });
});

describe('splitPartial', () => {
  const pts = [0, 1, 2, 3, 4];
  const id = (p: number) => p;
  it('bridges the open run from the last final point', () => {
    expect(splitPartial(pts, id, 3)).toEqual({ done: [0, 1, 2], open: [2, 3, 4] });
  });
  it('returns everything as final when nothing is open', () => {
    expect(splitPartial(pts, id, -1)).toEqual({ done: pts, open: [] });
  });
  it('has no bridge when the whole window is open', () => {
    expect(splitPartial([3, 4], id, 3)).toEqual({ done: [], open: [3, 4] });
  });
  it('has no open run when the window ends before the open period', () => {
    expect(splitPartial([0, 1], id, 3)).toEqual({ done: [0, 1], open: [] });
  });
});

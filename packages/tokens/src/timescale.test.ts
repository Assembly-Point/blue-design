import { describe, expect, it } from 'vitest';
import { clampTimescale, localTimescale } from './timescale';

const el = (scale: string | null, parent: unknown = null) =>
  ({
    getAttribute: (n: string) => (n === 'data-timescale' ? scale : null),
    parentElement: parent,
  }) as unknown as Element;

describe('timescale', () => {
  it('clamps and repairs bad values', () => {
    expect(clampTimescale(0.5)).toBe(0.5);
    expect(clampTimescale(0)).toBe(1);
    expect(clampTimescale('abc')).toBe(1);
    expect(clampTimescale(99)).toBe(4);
    expect(clampTimescale(0.001)).toBe(0.05);
  });

  it('multiplies local scales down the tree', () => {
    const inner = el('0.5', el(null, el('0.5')));
    expect(localTimescale(inner)).toBe(0.25);
    expect(localTimescale(null)).toBe(1);
  });
});

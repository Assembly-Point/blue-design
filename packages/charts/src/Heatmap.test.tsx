import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Heatmap, normaliseGrid, peakCell } from './Heatmap';

describe('normaliseGrid', () => {
  it('scales linearly to the max by default', () => {
    expect(normaliseGrid([[0, 5, 10]])).toEqual([[0, 0.5, 1]]);
  });

  it('log scale lifts small values so one peak does not wash them out', () => {
    const [row] = normaliseGrid([[1, 10, 1000]], 'log');
    const linear = normaliseGrid([[1, 10, 1000]])[0];
    expect(row?.[2]).toBe(1);
    // 10 of 1000 is 1% linear, about a third on the log scale.
    expect(linear?.[1]).toBeCloseTo(0.01);
    expect(row?.[1]).toBeGreaterThan(0.3);
    expect(row?.[1]).toBeLessThan(0.4);
  });

  it('keeps empty, zero and negative grids at zero', () => {
    expect(normaliseGrid([[0, 0]], 'log')).toEqual([[0, 0]]);
    expect(normaliseGrid([[-3, 0]])).toEqual([[0, 0]]);
  });
});

describe('Heatmap legend', () => {
  const grid = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => d * h));

  it('shows the range from 0 to the busiest slot, with the unit', () => {
    const { container } = render(<Heatmap title="Visites" grid={grid} unit=" v" />);
    const legend = container.querySelector('[aria-hidden="true"].tabular-nums');
    expect(legend?.textContent).toBe(`0 v${peakCell(grid)?.value} v`);
  });

  it('says the scale is logarithmic when it is', () => {
    const { container } = render(<Heatmap title="Visites" grid={grid} scale="log" />);
    expect(container.querySelector('[aria-hidden="true"].tabular-nums')?.textContent).toMatch(
      /138 \(.+\)$/,
    );
  });

  it('has no legend when every slot is empty', () => {
    const empty = Array.from({ length: 7 }, () => Array(24).fill(0));
    const { container } = render(<Heatmap title="Visites" grid={empty} />);
    expect(container.querySelector('[aria-hidden="true"].tabular-nums')).toBeNull();
  });
});

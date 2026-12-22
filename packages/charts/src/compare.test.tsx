import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BarList } from './BarChart';
import { Donut } from './Donut';
import { Heatmap } from './Heatmap';
import { XYChart } from './XYChart';

beforeEach(() => {
  // jsdom has no layout: give the chart a width so it draws its SVG.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 400,
    height: 220,
    top: 0,
    left: 0,
    right: 400,
    bottom: 220,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
});
afterEach(() => vi.restoreAllMocks());

const data = [
  { id: 'a', label: 'Alpha', value: 100 },
  { id: 'b', label: 'Beta', value: 150 },
  { id: 'c', label: 'Gamma', value: 40 },
];
const panel = () => screen.queryByRole('region', { name: /^(Comparison|Comparaison)$/ });
const rows = () =>
  within(panel() as HTMLElement)
    .getAllByRole('row')
    .slice(1);
const bar = (name: RegExp) => screen.getByRole('button', { name, pressed: false });

describe('comparing marks', () => {
  it('lists picked values in order with the difference from the first', () => {
    render(<BarList title="Sales" data={data} />);
    expect(panel()).toBeNull();
    fireEvent.click(bar(/^Alpha/));
    fireEvent.click(bar(/^Beta/));
    fireEvent.click(bar(/^Gamma/));
    expect(rows().map((r) => r.textContent?.replace(/\s/g, ''))).toEqual([
      'Alpha100',
      'Beta150+50(+50%)',
      'Gamma40−60(−60%)',
    ]);
  });

  it('unpicks on a second click and clears with Escape', () => {
    render(<Donut title="Sales" data={data} />);
    const slice = screen.getByRole('button', { name: /^Alpha.*100/ });
    fireEvent.click(slice);
    fireEvent.click(slice);
    expect(panel()).toBeNull();
    fireEvent.keyDown(slice, { key: 'Enter' });
    expect(rows()).toHaveLength(1);
    fireEvent.keyDown(slice, { key: 'Escape' });
    expect(panel()).toBeNull();
  });

  it('compares two heatmap cells', () => {
    const grid = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, () => d + 1));
    const { container } = render(<Heatmap title="Visits" grid={grid} />);
    const cells = container.querySelectorAll('[role="button"]');
    fireEvent.click(cells[0] as Element);
    fireEvent.click(cells[24] as Element);
    expect(rows()[1]?.textContent).toContain('+1');
  });

  it('compares two points in time across every series', () => {
    const { container } = render(
      <XYChart
        data={{
          title: 'Visits',
          xs: [0, 1, 2],
          series: [
            { id: 'p', name: 'Phone', values: [10, 20, 30] },
            { id: 'd', name: 'Desk', values: [5, 5, 10] },
          ],
        }}
      />,
    );
    const svg = container.querySelector('svg.apc-svg') as Element;
    fireEvent.click(svg, { clientX: 0 });
    fireEvent.click(svg, { clientX: 400 });
    expect(rows()[1]?.textContent).toContain('+20');
    expect(rows()[1]?.textContent).toContain('+5');
  });
});

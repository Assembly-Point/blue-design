import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BarChart } from './BarChart';
import { XYChart } from './XYChart';

beforeEach(() => {
  // jsdom has no layout: give the charts a width so they draw their SVG.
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

const xy = {
  title: 'Visites',
  xs: [1, 2, 3, 4],
  xLabel: (m: number) => `M${m}`,
  series: [{ id: 'v', name: 'Visites', values: [10, 12, 11, 4] }],
};

describe('period still running', () => {
  it('XYChart dashes the open run and hollows only the open points', () => {
    const { container } = render(<XYChart data={{ ...xy, partialFrom: 3 }} zoomable={false} />);
    const dashed = container.querySelectorAll('path[stroke-dasharray]');
    expect(dashed).toHaveLength(1);
    // Bridge from the last final point (index 2) to the open one: two points, one segment.
    expect(dashed[0]?.getAttribute('d')?.match(/[ML]/g)).toHaveLength(2);
    expect(container.querySelectorAll('circle[fill="var(--ap-surface)"]')).toHaveLength(1);
    expect(container.querySelector('rect[fill^="url(#apc-stripes"]')).not.toBeNull();
  });

  it('XYChart draws everything solid without partialFrom', () => {
    const { container } = render(<XYChart data={xy} zoomable={false} />);
    expect(container.querySelectorAll('path[stroke-dasharray]')).toHaveLength(0);
    expect(container.querySelector('rect[fill^="url(#apc-stripes"]')).toBeNull();
  });

  it('BarChart names the open bar as in progress and hatches only it', () => {
    const { container } = render(
      <BarChart
        title="Visites"
        data={[
          { id: 'a', label: 'Nov', value: 900 },
          { id: 'b', label: 'Déc', value: 300, partial: true },
        ]}
      />,
    );
    const names = [...container.querySelectorAll('svg rect[tabindex="0"]')].map((n) =>
      n.getAttribute('aria-label'),
    );
    expect(names[0]).not.toMatch(/\(/);
    expect(names[1]).toMatch(/^Déc \(.+\)/);
    expect(container.querySelectorAll('path[fill^="url(#apc-hatch"]')).toHaveLength(1);
  });
});

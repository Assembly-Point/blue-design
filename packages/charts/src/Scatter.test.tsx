import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Scatter } from './Scatter';

beforeEach(() => {
  // jsdom has no layout: give the chart a width so it draws its SVG.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 400,
    height: 320,
    top: 0,
    left: 0,
    right: 400,
    bottom: 320,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
});
afterEach(() => vi.restoreAllMocks());

const points = [
  { x: 100, y: 5, label: 'B', size: 1 },
  { x: 10, y: 50, label: 'A', size: 4 },
  { x: 1000, y: 500, label: 'C' },
];

describe('Scatter', () => {
  it('draws one mark per point, sized by area, with one in the tab order', () => {
    const { container } = render(
      <Scatter
        title="Posts"
        points={points}
        xTitle="Reach"
        yTitle="Likes"
        xScale="log"
        yScale="log"
      />,
    );
    const marks = [...container.querySelectorAll('circle[role="button"]')];
    expect(marks).toHaveLength(3);
    // size 4 is the max: R_MAX 14; size 1 is a quarter of the area: 3 + 0.5 * 11.
    expect(marks[1]?.getAttribute('r')).toBe('14');
    expect(marks[0]?.getAttribute('r')).toBe('8.5');
    expect(marks.filter((m) => m.getAttribute('tabindex') === '0')).toHaveLength(1);
  });

  it('puts each decade the same distance apart on a log axis', () => {
    const { container } = render(
      <Scatter title="Posts" points={points} xTitle="Reach" yTitle="Likes" xScale="log" />,
    );
    const cx = [...container.querySelectorAll('circle[role="button"]')].map((m) =>
      Number(m.getAttribute('cx')),
    );
    // A=10, B=100, C=1000 on a 10..1000 domain: left edge, middle, right edge.
    expect((cx[0] ?? 0) - (cx[1] ?? 0)).toBeCloseTo((cx[2] ?? 0) - (cx[0] ?? 0));
  });

  it('arrow keys walk the points left to right and show the tooltip', () => {
    const { container } = render(
      <Scatter title="Posts" points={points} xTitle="Reach" yTitle="Likes" xScale="log" />,
    );
    const marks = [...container.querySelectorAll<SVGCircleElement>('circle[role="button"]')];
    // Reading order is A (index 1), B (0), C (2).
    marks[1]?.focus();
    fireEvent.keyDown(marks[1] as Element, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(marks[0]);
    expect(container.querySelector('[role="status"]')?.textContent).toContain('B');
    fireEvent.keyDown(marks[0] as Element, { key: 'End' });
    expect(document.activeElement).toBe(marks[2]);
  });

  it('draws labels only for the chosen points', () => {
    const { container } = render(
      <Scatter title="Posts" points={points} xTitle="Reach" yTitle="Likes" labelled={[2]} />,
    );
    const texts = [...container.querySelectorAll('g[aria-hidden="true"] text')].map(
      (t) => t.textContent,
    );
    expect(texts).toEqual(['C']);
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Sparkline, sparkIndexAt } from './Stat';

describe('sparkIndexAt', () => {
  it('maps the pointer to the nearest point and clamps at both ends', () => {
    // width 96, pad 3, 5 points: points sit at x = 3, 25.5, 48, 70.5, 93
    expect(sparkIndexAt(0, 96, 5)).toBe(0);
    expect(sparkIndexAt(48, 96, 5)).toBe(2);
    expect(sparkIndexAt(70, 96, 5)).toBe(3);
    expect(sparkIndexAt(500, 96, 5)).toBe(4);
  });

  it('handles empty and single-point series', () => {
    expect(sparkIndexAt(10, 96, 0)).toBe(-1);
    expect(sparkIndexAt(10, 96, 1)).toBe(0);
  });
});

describe('Sparkline hover', () => {
  afterEach(() => vi.restoreAllMocks());

  const rect = { left: 0, top: 0, width: 96, height: 28, right: 96, bottom: 28, x: 0, y: 0 };

  it('shows the value, a vertical line and a dot on the hovered point, and clears on leave', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(rect as DOMRect);
    const { container } = render(
      <Sparkline values={[10, 20, 30, 40, 41]} labels={['a', 'b', 'c', 'd', 'e']} />,
    );
    const svg = container.querySelector('svg') as SVGElement;
    expect(screen.queryByRole('status')).toBeNull();
    fireEvent.pointerMove(svg, { clientX: 48 });
    expect(screen.getByRole('status').textContent).toContain('30');
    expect(screen.getByRole('status').textContent).toContain('c');
    expect(svg.querySelectorAll('line')).toHaveLength(1);
    fireEvent.pointerLeave(svg);
    expect(screen.queryByRole('status')).toBeNull();
    expect(svg.querySelectorAll('line')).toHaveLength(0);
  });

  it('moves with the arrow keys', () => {
    const { container } = render(<Sparkline values={[1, 2, 3]} format={(v) => `v${v}`} />);
    const svg = container.querySelector('svg') as SVGElement;
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    expect(screen.getByRole('status').textContent).toContain('v1');
    fireEvent.keyDown(svg, { key: 'End' });
    expect(screen.getByRole('status').textContent).toContain('v3');
    fireEvent.keyDown(svg, { key: 'Escape' });
    expect(screen.queryByRole('status')).toBeNull();
  });
});

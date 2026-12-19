import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RangeSlider } from './RangeSlider';
import { moveRangeEnd, normalizeRange } from './rangeMath';

describe('rangeMath', () => {
  it('stops the low end at the high end minus the gap instead of pushing it', () => {
    expect(moveRangeEnd([20, 60], 'low', 90, 0, 100, 10)).toEqual([50, 60]);
    expect(moveRangeEnd([20, 60], 'high', 5, 0, 100, 10)).toEqual([20, 30]);
  });

  it('clamps a move to the bounds', () => {
    expect(moveRangeEnd([20, 60], 'low', -40, 0, 100)).toEqual([0, 60]);
    expect(moveRangeEnd([20, 60], 'high', 400, 0, 100)).toEqual([20, 100]);
  });

  it('swaps reversed ends, clamps them and widens a band narrower than the gap', () => {
    expect(normalizeRange([80, 30], 0, 100)).toEqual([30, 80]);
    expect(normalizeRange([-5, 500], 0, 100)).toEqual([0, 100]);
    expect(normalizeRange([95, 96], 0, 100, 10)).toEqual([90, 100]);
  });

  it('reads an empty range as a single point', () => {
    expect(normalizeRange([3, 9], 5, 5)).toEqual([5, 5]);
  });
});

function setup(value: [number, number] = [20, 60], minGap = 0) {
  const onChange = vi.fn();
  render(
    <RangeSlider
      label="Price"
      minLabel="Lowest price"
      maxLabel="Highest price"
      value={value}
      minGap={minGap}
      onChange={onChange}
      format={(v) => `${v} $`}
    />,
  );
  return {
    onChange,
    low: screen.getByRole('slider', { name: 'Lowest price' }) as HTMLInputElement,
    high: screen.getByRole('slider', { name: 'Highest price' }) as HTMLInputElement,
  };
}

describe('RangeSlider', () => {
  it('shows the formatted band and names each thumb', () => {
    const { low, high } = setup();
    expect(screen.getByRole('group', { name: 'Price' }).textContent).toContain('20 $ – 60 $');
    expect(low.getAttribute('aria-valuetext')).toBe('20 $');
    expect(high.getAttribute('aria-valuetext')).toBe('60 $');
  });

  it('reports a move of the low thumb and keeps the high end', () => {
    const { low, onChange } = setup();
    fireEvent.change(low, { target: { value: '35' } });
    expect(onChange).toHaveBeenCalledWith([35, 60]);
  });

  it('stops the high thumb at the low one plus the gap', () => {
    const { high, onChange } = setup([20, 60], 5);
    fireEvent.change(high, { target: { value: '10' } });
    expect(onChange).toHaveBeenCalledWith([20, 25]);
  });

  it('does not report a move that changes nothing', () => {
    const { low, onChange } = setup([60, 60]);
    fireEvent.change(low, { target: { value: '80' } });
    expect(onChange).not.toHaveBeenCalled();
  });
});

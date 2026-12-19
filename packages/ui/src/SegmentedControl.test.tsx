import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { nextEnabled, SegmentedControl } from './SegmentedControl';

type P = '1w' | '1m' | '1y' | 'all';
const OPTIONS = [
  { value: '1w' as const, label: '1 w' },
  { value: '1m' as const, label: '1 m', disabled: true },
  { value: '1y' as const, label: '1 y' },
  { value: 'all' as const, label: 'All' },
];

function Period({ onChange }: { onChange?: (v: P) => void }) {
  const [v, setV] = useState<P>('1w');
  return (
    <SegmentedControl<P>
      label="Period"
      options={OPTIONS}
      value={v}
      onChange={(x) => {
        setV(x);
        onChange?.(x);
      }}
    />
  );
}

describe('nextEnabled', () => {
  it('skips disabled options and wraps both ways', () => {
    expect(nextEnabled(OPTIONS, 0, 1)).toBe(2);
    expect(nextEnabled(OPTIONS, 2, -1)).toBe(0);
    expect(nextEnabled(OPTIONS, 3, 1)).toBe(0);
    expect(nextEnabled(OPTIONS, 0, -1)).toBe(3);
    expect(nextEnabled([{ disabled: true }], 0, 1)).toBe(-1);
  });
});

describe('SegmentedControl', () => {
  it('marks only the chosen option as checked and makes it the single tab stop', () => {
    render(<Period />);
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('arrow keys choose the next enabled option and move focus to it', () => {
    const onChange = vi.fn();
    render(<Period onChange={onChange} />);
    const first = screen.getByRole('radio', { name: '1 w' });
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('1y');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: '1 y' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('all');
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('1w');
  });

  it('a click chooses, a disabled option and the current one do nothing', () => {
    const onChange = vi.fn();
    render(<Period onChange={onChange} />);
    fireEvent.click(screen.getByRole('radio', { name: '1 m' }));
    fireEvent.click(screen.getByRole('radio', { name: '1 w' }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: 'All' }));
    expect(onChange).toHaveBeenCalledWith('all');
  });

  it('a disabled group has no enabled option', () => {
    render(
      <SegmentedControl label="Unit" options={OPTIONS} value="1w" onChange={() => {}} disabled />,
    );
    expect(screen.getAllByRole('radio').every((r) => (r as HTMLButtonElement).disabled)).toBe(true);
  });
});

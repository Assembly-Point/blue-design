import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Slider } from './Slider';

describe('Slider', () => {
  it('exposes its label as the accessible name of a range input', () => {
    render(<Slider label="Volume" value={40} onChange={() => {}} />);
    const range = screen.getByRole('slider', { name: 'Volume' }) as HTMLInputElement;
    expect(range.value).toBe('40');
  });

  it('reports a numeric value when moved', () => {
    const onChange = vi.fn();
    render(<Slider label="Volume" value={40} min={0} max={100} step={5} onChange={onChange} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '65' } });
    expect(onChange).toHaveBeenCalledWith(65);
  });

  it('shows and announces the formatted value', () => {
    render(<Slider label="Time" value={25} onChange={() => {}} format={(v) => `${v} min`} />);
    expect(screen.getByText('25 min')).toBeTruthy();
    expect(screen.getByRole('slider', { name: 'Time' }).getAttribute('aria-valuetext')).toBe(
      '25 min',
    );
  });

  it('does not respond when disabled', () => {
    render(<Slider label="Volume" value={40} disabled onChange={() => {}} />);
    expect((screen.getByRole('slider', { name: 'Volume' }) as HTMLInputElement).disabled).toBe(
      true,
    );
  });
});

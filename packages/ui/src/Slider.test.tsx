import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Slider } from './Slider';

describe('Slider', () => {
  it('reports the new number', () => {
    const onChange = vi.fn();
    render(<Slider label="Volume" value={10} onChange={onChange} />);
    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '40' } });
    expect(onChange).toHaveBeenCalledWith(40);
  });

  it('bare mode keeps the accessible name and the value text', () => {
    render(<Slider label="Effort" value={2} max={4} hideLabel onChange={() => {}} />);
    const slider = screen.getByRole('slider', { name: 'Effort' });
    expect(slider.getAttribute('aria-valuetext')).toBe('2');
    expect(screen.getByText('Effort').closest('div')?.className).toContain('sr-only');
  });
});

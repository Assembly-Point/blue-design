import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('reports the new checked state when the label text is clicked', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Send me news" onChange={onChange} />);
    fireEvent.click(screen.getByText('Send me news'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('sets the indeterminate flag on the DOM node', () => {
    render(<Checkbox label="All" indeterminate />);
    const box = screen.getByRole('checkbox', { name: 'All' }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
  });

  it('marks the box invalid and links the error message to it', () => {
    render(<Checkbox label="Terms" error="Required" />);
    const box = screen.getByRole('checkbox', { name: 'Terms' });
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Required').id).toBeTruthy();
    expect(box.getAttribute('aria-describedby')).toContain(screen.getByText('Required').id);
  });
});

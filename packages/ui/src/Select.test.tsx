import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

const sizes = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large', disabled: true },
];

describe('Select', () => {
  it('exposes its label as the accessible name', () => {
    render(<Select label="Size" options={sizes} defaultValue="s" />);
    expect(screen.getByRole('combobox', { name: 'Size' })).toBeTruthy();
  });

  it('reports the chosen value', () => {
    const onChange = vi.fn();
    render(<Select label="Size" options={sizes} defaultValue="s" onChange={onChange} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Size' }), { target: { value: 'm' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('combobox', { name: 'Size' }) as HTMLSelectElement).value).toBe('m');
  });

  it('adds an empty first choice when placeholder is set', () => {
    render(<Select label="Size" options={sizes} placeholder="Pick one" defaultValue="" />);
    const first = screen.getByRole('option', { name: 'Pick one' }) as HTMLOptionElement;
    expect(first.value).toBe('');
  });

  it('keeps disabled options from being chosen', () => {
    render(<Select label="Size" options={sizes} />);
    const large = screen.getByRole('option', { name: 'Large' }) as HTMLOptionElement;
    expect(large.disabled).toBe(true);
  });

  it('links the error line to the field for screen readers', () => {
    render(<Select label="Size" options={sizes} error="Choose a size" />);
    const field = screen.getByRole('combobox', { name: 'Size' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(field.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Choose a size',
    );
  });
});

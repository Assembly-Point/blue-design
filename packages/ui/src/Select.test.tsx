import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './Select';

const sizes = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large', disabled: true },
];

function ControlledSelect() {
  const [v, setV] = useState('s');
  return <Select label="Size" options={sizes} value={v} onChange={(e) => setV(e.target.value)} />;
}

describe('Select', () => {
  it('is labelled by its label text and reports the chosen value', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Select label="Size" options={sizes} onChange={onChange} />);

    const select = screen.getByRole('combobox', { name: 'Size' }) as HTMLSelectElement;
    await user.selectOptions(select, 'm');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(select.value).toBe('m');
  });

  it('keeps the label for screen readers when hideLabel is set', () => {
    render(<Select label="Sort by" hideLabel options={sizes} />);

    expect(screen.getByRole('combobox', { name: 'Sort by' })).toBeTruthy();
    expect(screen.getByText('Sort by').className).toContain('sr-only');
  });

  it('adds an empty first choice for the placeholder', () => {
    render(<Select label="Size" placeholder="Choose a size" options={sizes} defaultValue="" />);

    const select = screen.getByRole('combobox', { name: 'Size' }) as HTMLSelectElement;
    expect(select.options[0]?.textContent).toBe('Choose a size');
    expect(select.value).toBe('');
    expect(select.options.length).toBe(sizes.length + 1);
  });

  it('does not let the user pick a disabled option', async () => {
    const user = userEvent.setup();
    render(<ControlledSelect />);

    const select = screen.getByRole('combobox', { name: 'Size' }) as HTMLSelectElement;
    await user.selectOptions(select, 'l');

    expect(select.value).toBe('s');
    expect((screen.getByRole('option', { name: 'Large' }) as HTMLOptionElement).disabled).toBe(
      true,
    );
  });

  it('links the error text to the field and marks it invalid', () => {
    render(<Select label="Size" options={sizes} error="Pick a size" />);

    const select = screen.getByRole('combobox', { name: 'Size' });
    expect(select.getAttribute('aria-invalid')).toBe('true');
    const describedBy = select.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy as string)?.textContent).toBe('Pick a size');
  });
});

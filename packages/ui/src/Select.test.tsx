import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Select } from './Select';

function Country() {
  const [value, setValue] = useState('');
  return (
    <Select
      label="Country"
      placeholder="Choose one"
      value={value}
      onChange={(e) => setValue(e.currentTarget.value)}
      options={[
        { value: 'ca', label: 'Canada' },
        { value: 'fr', label: 'France', disabled: true },
      ]}
    />
  );
}

describe('Select', () => {
  it('is named by its label and offers the placeholder first', () => {
    render(<Country />);
    const field = screen.getByRole('combobox', { name: 'Country' }) as HTMLSelectElement;
    expect(field.value).toBe('');
    expect(field.options[0]?.textContent).toBe('Choose one');
    expect(field.options[0]?.disabled).toBe(true);
  });

  it('reports the value the user picks', () => {
    render(<Country />);
    const field = screen.getByRole('combobox', { name: 'Country' }) as HTMLSelectElement;
    fireEvent.change(field, { target: { value: 'ca' } });
    expect(field.value).toBe('ca');
  });

  it('links an error message to the field for screen readers', () => {
    render(
      <Select
        label="Country"
        error="Pick a country."
        options={[{ value: 'ca', label: 'Canada' }]}
        defaultValue="ca"
      />,
    );
    const field = screen.getByRole('combobox', { name: 'Country' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Pick a country.').id).toBe(field.getAttribute('aria-describedby'));
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Combobox, type ComboboxOption, foldText, matchesQuery } from './Combobox';
import { Select } from './Select';

const cities: ComboboxOption[] = [
  { value: 'mtl', label: 'Montréal' },
  { value: 'qc', label: 'Québec' },
  { value: 'gat', label: 'Gatineau', disabled: true },
  { value: 'tr', label: 'Trois-Rivières' },
];

function setup(props: Partial<Parameters<typeof Combobox>[0]> = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(
    <>
      <Combobox label="City" options={cities} onChange={onChange} emptyText="No match" {...props} />
      <button type="button">after</button>
    </>,
  );
  const input = screen.getByRole('combobox', { name: 'City' }) as HTMLInputElement;
  return { user, onChange, input };
}

const visibleLabels = () => screen.queryAllByRole('option').map((o) => o.textContent);
const activeLabel = (input: HTMLInputElement) => {
  const id = input.getAttribute('aria-activedescendant');
  return id ? document.getElementById(id)?.textContent : null;
};

/** Holds a controlled Combobox and a button that sets its value from outside. */
function Host() {
  const [v, setV] = useState<string | null>('mtl');
  return (
    <>
      <Combobox label="City" options={cities} value={v} onChange={setV} />
      <button type="button" onClick={() => setV('tr')}>
        set
      </button>
    </>
  );
}

describe('foldText and matchesQuery', () => {
  it('ignore case and accents', () => {
    expect(foldText('Trois-Rivières')).toBe('trois-rivieres');
    expect(matchesQuery(cities[0] as ComboboxOption, ' MONTRE ')).toBe(true);
    expect(matchesQuery(cities[1] as ComboboxOption, 'mont')).toBe(false);
  });
});

describe('Combobox', () => {
  it('typing filters the list, accent-insensitively, and highlights the first match', async () => {
    const { user, input } = setup();
    await user.type(input, 'rivi');
    expect(visibleLabels()).toEqual(['Trois-Rivières']);
    expect(activeLabel(input)).toBe('Trois-Rivières');
  });

  it('Enter picks the highlighted option and shows its label', async () => {
    const { user, input, onChange } = setup();
    await user.type(input, 'que{Enter}');
    expect(onChange).toHaveBeenCalledWith('qc');
    expect(input.value).toBe('Québec');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('arrow keys skip disabled options and wrap', async () => {
    const { user, input } = setup();
    input.focus();
    await user.keyboard('{ArrowDown}');
    expect(activeLabel(input)).toBe('Montréal');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(activeLabel(input)).toBe('Trois-Rivières');
    await user.keyboard('{ArrowDown}');
    expect(activeLabel(input)).toBe('Montréal');
    await user.keyboard('{End}');
    expect(activeLabel(input)).toBe('Trois-Rivières');
  });

  it('a click on an option picks it; a disabled one does nothing', async () => {
    const { user, input, onChange } = setup();
    await user.click(input);
    await user.click(screen.getByRole('option', { name: 'Gatineau' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('option', { name: 'Montréal' }));
    expect(onChange).toHaveBeenCalledWith('mtl');
    expect(input.value).toBe('Montréal');
  });

  it('leaving the field puts back the picked label instead of the half-typed text', async () => {
    const { user, input, onChange } = setup({ defaultValue: 'qc' });
    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
    await user.type(input, 'xyz');
    expect(screen.getByText('No match')).toBeTruthy();
    await user.tab();
    expect(input.value).toBe('');
  });

  it('Escape closes the list first, then restores the label', async () => {
    const { user, input, onChange } = setup({ defaultValue: 'mtl' });
    await user.type(input, '{Backspace}{Backspace}');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{Escape}');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    await user.keyboard('{Escape}');
    expect(input.value).toBe('Montréal');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('follows a controlled value set from outside', async () => {
    const user = userEvent.setup();
    render(<Host />);
    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input.value).toBe('Montréal');
    await user.click(screen.getByRole('button', { name: 'set' }));
    expect(input.value).toBe('Trois-Rivières');
  });
});

describe('Select', () => {
  it('links its label, adds the placeholder choice and reports changes', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Select
        label="Size"
        placeholder="Pick one"
        options={[
          { value: 's', label: 'Small' },
          { value: 'l', label: 'Large' },
        ]}
        defaultValue=""
        onChange={(e) => onChange(e.target.value)}
        error="Required"
      />,
    );
    const select = screen.getByRole('combobox', { name: 'Size' }) as HTMLSelectElement;
    expect([...select.options].map((o) => o.text)).toEqual(['Pick one', 'Small', 'Large']);
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Required').id).toBe(select.getAttribute('aria-describedby'));
    await user.selectOptions(select, 'l');
    expect(onChange).toHaveBeenCalledWith('l');
  });
});

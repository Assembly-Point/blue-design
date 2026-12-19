import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { RadioGroup } from './RadioGroup';

const options = [
  { value: 'pdf', label: 'PDF' },
  { value: 'csv', label: 'CSV', description: 'Opens in a spreadsheet' },
  { value: 'json', label: 'JSON', disabled: true },
] as const;

function Picker({ initial = null as 'pdf' | 'csv' | null }) {
  const [value, setValue] = useState<'pdf' | 'csv' | null>(initial);
  return (
    <>
      <RadioGroup
        label="Format"
        options={[...options]}
        value={value}
        onChange={(next) => setValue(next as 'pdf' | 'csv')}
      />
      <output aria-label="Chosen">{value ?? 'none'}</output>
    </>
  );
}

describe('RadioGroup', () => {
  it('is named by its legend and lists every option as a radio', () => {
    render(<Picker />);
    const group = screen.getByRole('group', { name: 'Format' });
    expect(group).toBeTruthy();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('chooses an option when the user clicks its label', () => {
    render(<Picker />);
    fireEvent.click(screen.getByRole('radio', { name: /CSV/ }));
    expect(screen.getByLabelText('Chosen').textContent).toBe('csv');
    expect((screen.getByRole('radio', { name: /CSV/ }) as HTMLInputElement).checked).toBe(true);
  });

  it('never chooses a disabled option', () => {
    render(<Picker />);
    const json = screen.getByRole('radio', { name: 'JSON' }) as HTMLInputElement;
    expect(json.disabled).toBe(true);
    fireEvent.click(json);
    expect(screen.getByLabelText('Chosen').textContent).toBe('none');
  });

  it('shows the chosen option when value is set from outside', () => {
    render(<Picker initial="pdf" />);
    expect((screen.getByRole('radio', { name: 'PDF' }) as HTMLInputElement).checked).toBe(true);
  });
});

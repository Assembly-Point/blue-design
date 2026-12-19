import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Textarea } from './Textarea';

function Counted() {
  const [value, setValue] = useState('');
  return (
    <Textarea
      label="Note"
      maxLength={5}
      showCount
      value={value}
      onChange={(e) => setValue(e.currentTarget.value)}
    />
  );
}

describe('Textarea', () => {
  it('shows the number of characters typed against the limit', () => {
    render(<Counted />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'abc' } });
    expect(screen.getByText('3 / 5')).toBeTruthy();
  });

  it('counts the text of an uncontrolled field from its default value and its typing', () => {
    render(<Textarea label="Note" maxLength={10} showCount defaultValue="abcd" />);
    const field = screen.getByRole('textbox', { name: 'Note' });
    expect(screen.getByText('4 / 10')).toBeTruthy();
    fireEvent.change(field, { target: { value: 'abcdef' } });
    expect(screen.getByText('6 / 10')).toBeTruthy();
  });

  it('never accepts more characters than maxLength allows', () => {
    render(<Counted />);
    const field = screen.getByRole('textbox', { name: 'Note' }) as HTMLTextAreaElement;
    expect(field.maxLength).toBe(5);
  });

  it('keeps the accessible name when the label is hidden', () => {
    render(<Textarea label="Note" hideLabel />);
    expect(screen.getByRole('textbox', { name: 'Note' })).toBeTruthy();
    expect(screen.getByText('Note').className).toContain('sr-only');
  });
});

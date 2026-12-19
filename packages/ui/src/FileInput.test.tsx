import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileInput } from './FileInput';

describe('FileInput', () => {
  it('names the file input by its visible label', () => {
    render(<FileInput label="Logo" />);
    const input = screen.getByLabelText('Logo') as HTMLInputElement;
    expect(input.type).toBe('file');
  });

  it('shows the names of the chosen files and passes the files on', () => {
    const onChange = vi.fn();
    render(<FileInput label="Photos" multiple onChange={onChange} />);
    const first = new File(['a'], 'cover.png', { type: 'image/png' });
    const second = new File(['b'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByLabelText('Photos'), { target: { files: [first, second] } });
    expect(screen.getByText('cover.png, notes.txt')).toBeTruthy();
    expect(onChange).toHaveBeenCalledWith([first, second]);
  });

  it('says that no file is chosen until the user picks one', () => {
    render(<FileInput label="Logo" />);
    expect(screen.getByText('Aucun fichier choisi')).toBeTruthy();
  });

  it('links an error message to the input for screen readers', () => {
    render(<FileInput label="Logo" error="The file is too large." />);
    const input = screen.getByLabelText('Logo');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('The file is too large.').id).toBe(
      input.getAttribute('aria-describedby'),
    );
  });
});

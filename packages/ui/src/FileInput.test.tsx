import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileInput } from './FileInput';

describe('FileInput', () => {
  it('reports the chosen files and lists their names', () => {
    const onFiles = vi.fn();
    render(<FileInput label="Photos" buttonLabel="Browse" onFiles={onFiles} multiple />);
    const input = screen.getByLabelText('Photos') as HTMLInputElement;
    const files = [new File(['a'], 'a.png'), new File(['b'], 'b.png')];
    fireEvent.change(input, { target: { files } });
    expect(onFiles).toHaveBeenCalledWith(files);
    expect(screen.getByText('a.png, b.png')).toBeTruthy();
  });

  it('shows the empty label until a file is chosen', () => {
    render(<FileInput label="Photos" buttonLabel="Browse" emptyLabel="None yet" />);
    expect(screen.getByText('None yet')).toBeTruthy();
  });

  it('links the error to the field and marks it invalid', () => {
    render(<FileInput label="Photos" buttonLabel="Browse" error="Too big" />);
    const input = screen.getByLabelText('Photos');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('Too big').id);
  });
});

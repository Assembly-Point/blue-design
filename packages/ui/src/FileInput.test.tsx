import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FileInput } from './FileInput';

function pick(input: HTMLInputElement, files: File[]) {
  fireEvent.change(input, { target: { files } });
}

describe('FileInput', () => {
  it('exposes its label as the accessible name of a file field', () => {
    render(<FileInput label="Photo" />);
    const field = screen.getByLabelText('Photo') as HTMLInputElement;
    expect(field.type).toBe('file');
  });

  it('reports only the files that match accept and rejects the others', () => {
    const onChange = vi.fn();
    const onReject = vi.fn();
    render(
      <FileInput label="Photo" accept="image/*" multiple onChange={onChange} onReject={onReject} />,
    );
    const png = new File(['a'], 'a.png', { type: 'image/png' });
    const pdf = new File(['b'], 'b.pdf', { type: 'application/pdf' });
    pick(screen.getByLabelText('Photo') as HTMLInputElement, [png, pdf]);
    expect(onChange).toHaveBeenCalledWith([png]);
    expect(onReject).toHaveBeenCalledWith([pdf]);
  });

  it('passes every file through when accept is empty', () => {
    const onChange = vi.fn();
    const onReject = vi.fn();
    render(<FileInput label="Any" onChange={onChange} onReject={onReject} />);
    const txt = new File(['x'], 'notes.txt', { type: 'text/plain' });
    pick(screen.getByLabelText('Any') as HTMLInputElement, [txt]);
    expect(onChange).toHaveBeenCalledWith([txt]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('reports an empty selection when the person clears the field', () => {
    const onChange = vi.fn();
    render(<FileInput label="Any" onChange={onChange} />);
    pick(screen.getByLabelText('Any') as HTMLInputElement, []);
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('links the error line to the field for screen readers', () => {
    render(<FileInput label="Photo" error="Choose an image" />);
    const field = screen.getByLabelText('Photo');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    const described = document.getElementById(field.getAttribute('aria-describedby') ?? '');
    expect(described?.textContent).toBe('Choose an image');
  });
});

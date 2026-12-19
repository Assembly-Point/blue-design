import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FileInput, type FileInputProps } from './FileInput';
import type { PickRejection } from './pickFiles';
import { formatFileSize, pickFiles } from './pickFiles';

const file = (name: string, type: string, size = 10) =>
  new File([new Uint8Array(size)], name, { type, lastModified: 1 });

describe('pickFiles', () => {
  const png = file('a.png', 'image/png');
  const pdf = file('b.pdf', 'application/pdf');
  const big = file('c.png', 'image/png', 5000);

  it('refuses files by type and size and keeps the rest', () => {
    const r = pickFiles([], [png, pdf, big], { accept: 'image/*', multiple: true, maxSize: 1000 });
    expect(r.files).toEqual([png]);
    expect(r.rejected).toEqual([
      { file: pdf, reason: 'type' },
      { file: big, reason: 'size' },
    ]);
  });

  it('adds to the list without duplicates and stops at maxFiles', () => {
    const other = file('d.png', 'image/png');
    const third = file('e.png', 'image/png');
    const r = pickFiles([png], [png, other, third], { multiple: true, maxFiles: 2 });
    expect(r.files).toEqual([png, other]);
    expect(r.rejected).toEqual([{ file: third, reason: 'count' }]);
  });

  it('replaces the file in single mode and keeps it when every pick is refused', () => {
    expect(pickFiles([png], [pdf]).files).toEqual([pdf]);
    expect(pickFiles([png], [pdf], { accept: '.png' }).files).toEqual([png]);
  });

  it('prints sizes in the reader language', () => {
    expect(formatFileSize(512, 'en')).toBe('512 byte');
    expect(formatFileSize(12_300, 'en')).toBe('12 kB');
    expect(formatFileSize(1_500_000, 'fr')).toMatch(/^1,5\s?Mo$/);
  });
});

function Host(props: Partial<FileInputProps>) {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileInput
      label="Photos"
      buttonLabel="Choose"
      emptyLabel="No file"
      removeLabel={(n) => `Remove ${n}`}
      files={files}
      onChange={setFiles}
      {...props}
    />
  );
}

const input = () => document.querySelector('input[type="file"]') as HTMLInputElement;

describe('FileInput', () => {
  it('lists picked files and removes one with its button', async () => {
    render(<Host multiple />);
    expect(screen.getByText('No file')).toBeTruthy();
    await userEvent.upload(input(), [file('a.png', 'image/png'), file('b.png', 'image/png')]);
    expect(screen.getByText('a.png')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Remove a.png' }));
    expect(screen.queryByText('a.png')).toBeNull();
    expect(screen.getByText('b.png')).toBeTruthy();
  });

  it('opens the native picker from the button', async () => {
    render(<Host />);
    const click = vi.spyOn(input(), 'click');
    await userEvent.click(screen.getByRole('button', { name: 'Choose' }));
    expect(click).toHaveBeenCalled();
  });

  it('reports refused files and keeps them out of the list', () => {
    const onReject = vi.fn<(r: PickRejection<File>[]) => void>();
    render(<Host accept="image/*" onReject={onReject} />);
    const pdf = file('x.pdf', 'application/pdf');
    fireEvent.change(input(), { target: { files: [pdf] } });
    expect(onReject).toHaveBeenCalledWith([{ file: pdf, reason: 'type' }]);
    expect(screen.getByText('No file')).toBeTruthy();
  });

  it('links the error to the button for screen readers', () => {
    render(<Host error="Too big" />);
    const button = screen.getByRole('button', { name: 'Choose' });
    expect(button.getAttribute('aria-invalid')).toBe('true');
    const ids = (button.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toContain('Too big');
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBox } from './SearchBox';

describe('SearchBox', () => {
  it('reports the typed text through onChange, including the text already in the field', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SearchBox value="pomme" onChange={onChange} lang="en" />);
    await user.type(screen.getByRole('searchbox'), 'x');
    expect(onChange).toHaveBeenLastCalledWith('pommex');
  });

  it('tells analytics what is being searched for, so the dashboard can list it', () => {
    const search = vi.fn();
    window.apTrack = { search };
    const { rerender } = render(<SearchBox value="" onChange={() => {}} lang="en" />);
    rerender(<SearchBox value="kiwi" onChange={() => {}} lang="en" />);
    expect(search).toHaveBeenLastCalledWith('kiwi');
    window.apTrack = undefined;
  });

  it('clears the field from the clear button and focuses through inputRef', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const input = createRef<HTMLInputElement>();
    render(<SearchBox value="kiwi" onChange={onChange} lang="en" inputRef={input} />);
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onChange).toHaveBeenLastCalledWith('');
    input.current?.focus();
    expect(document.activeElement).toBe(input.current);
  });
});

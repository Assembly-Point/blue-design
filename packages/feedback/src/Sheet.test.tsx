import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Sheet } from './Sheet';

let setOpen: (open: boolean) => void = () => {};

function Page() {
  const [open, set] = useState(false);
  setOpen = set;
  return (
    <main id="page">
      <button type="button" onClick={() => set(true)}>
        Open
      </button>
      <Sheet open={open} onClose={() => set(false)} title="Details">
        <p>Body</p>
      </Sheet>
    </main>
  );
}

describe('Sheet', () => {
  it('makes the page behind inert while open and gives it back, with focus, on close', () => {
    const { container } = render(<Page />);
    const page = container.querySelector('#page')?.parentElement as HTMLElement;
    const opener = container.querySelector('button') as HTMLButtonElement;
    opener.focus();
    act(() => setOpen(true));
    expect(page.hasAttribute('inert')).toBe(true);
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog.closest('[inert]')).toBeNull();
    act(() => setOpen(false));
    expect(page.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});

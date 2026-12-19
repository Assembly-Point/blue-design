import { fireEvent, render } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useModalFocus } from './useModalFocus';

function Harness({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    onClose();
  };
  const ref = useModalFocus<HTMLDivElement>(open, close);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open
      </button>
      {open && (
        <div ref={ref} role="dialog">
          <button type="button">first</button>
          <button type="button">last</button>
        </div>
      )}
    </>
  );
}

describe('useModalFocus', () => {
  it('moves focus into the popup when it opens', () => {
    const { getByText } = render(<Harness onClose={vi.fn()} />);
    getByText('open').focus();
    fireEvent.click(getByText('open'));
    expect(document.activeElement).toBe(getByText('first'));
  });

  it('Escape closes the popup', () => {
    const onClose = vi.fn();
    const { getByText } = render(<Harness onClose={onClose} />);
    fireEvent.click(getByText('open'));
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Tab from the last control wraps to the first', () => {
    const { getByText } = render(<Harness onClose={vi.fn()} />);
    fireEvent.click(getByText('open'));
    getByText('last').focus();
    fireEvent.keyDown(getByText('last'), { key: 'Tab' });
    expect(document.activeElement).toBe(getByText('first'));
  });

  it('returns focus to the opener when the popup closes', () => {
    const { getByText, queryByRole } = render(<Harness onClose={vi.fn()} />);
    const opener = getByText('open');
    opener.focus();
    fireEvent.click(opener);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('makes the page behind inert while open and gives it back on close', () => {
    const { getByText, queryByRole } = render(<Harness onClose={vi.fn()} />);
    const opener = getByText('open');
    opener.focus();
    fireEvent.click(opener);
    expect(opener.hasAttribute('inert')).toBe(true);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(queryByRole('dialog')).toBeNull();
    expect(opener.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { describe, expect, it } from 'vitest';
import { useFocusTrap, useInertOthers } from './hooks';

function Trapped() {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(true, ref);
  return (
    <div ref={ref}>
      <button type="button">First</button>
      <select aria-label="Pick">
        <option>One</option>
      </select>
      <textarea aria-label="Notes" />
    </div>
  );
}

describe('useFocusTrap', () => {
  it('moves Tab from the last field, a textarea, back to the first button', async () => {
    const user = userEvent.setup();
    const { getByLabelText, getByRole } = render(<Trapped />);
    getByLabelText('Notes').focus();
    await user.tab();
    expect(document.activeElement).toBe(getByRole('button', { name: 'First' }));
  });
});

function Popup({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useInertOthers(open, ref);
  if (!open) return null;
  return createPortal(
    <div ref={ref}>
      <button type="button">Inside</button>
    </div>,
    document.body,
  );
}

describe('useInertOthers', () => {
  it('makes the page behind an open popup inert and restores it on close', () => {
    const page = document.createElement('main');
    page.innerHTML = '<button type="button">Behind</button>';
    document.body.appendChild(page);
    const { rerender, unmount } = render(<Popup open={false} />);
    expect(page.hasAttribute('inert')).toBe(false);

    rerender(<Popup open />);
    expect(page.hasAttribute('inert')).toBe(true);

    rerender(<Popup open={false} />);
    expect(page.hasAttribute('inert')).toBe(false);
    unmount();
    page.remove();
  });
});

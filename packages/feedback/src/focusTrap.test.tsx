import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useFocusTrap } from './hooks';

function Trapped({ last }: { last: 'textarea' | 'select' | 'button' }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(true, ref);
  return (
    <div ref={ref}>
      <button type="button">First</button>
      {last === 'textarea' && <textarea aria-label="Notes" />}
      {last === 'select' && (
        <select aria-label="Units">
          <option>Metric</option>
        </select>
      )}
      {last === 'button' && <button type="button">Last</button>}
    </div>
  );
}

describe('useFocusTrap', () => {
  it.each(['textarea', 'select'] as const)(
    'wraps Tab from a last %s back to the first control',
    (last) => {
      render(<Trapped last={last} />);
      const first = screen.getByRole('button', { name: 'First' });
      const lastEl =
        last === 'textarea' ? screen.getByLabelText('Notes') : screen.getByLabelText('Units');
      lastEl.focus();
      const notPrevented = fireEvent.keyDown(lastEl, { key: 'Tab' });
      expect(notPrevented).toBe(false);
      expect(document.activeElement).toBe(first);
    },
  );

  it('wraps Shift+Tab from the first control to a last textarea', () => {
    render(<Trapped last="textarea" />);
    const first = screen.getByRole('button', { name: 'First' });
    first.focus();
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(screen.getByLabelText('Notes'));
  });
});

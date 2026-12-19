import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useFocusTrap } from './hooks';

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

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Popover } from './Popover';

const demo = (extra: Partial<Parameters<typeof Popover>[0]> = {}) => (
  <div>
    <Popover
      label="Filters"
      trigger={(p) => (
        <button type="button" {...p}>
          Open
        </button>
      )}
      {...extra}
    >
      <input aria-label="Name" />
    </Popover>
    <button type="button">Elsewhere</button>
  </div>
);

function Host() {
  const [open, setOpen] = useState(true);
  return (
    <>
      {demo({ open, onOpenChange: setOpen })}
      <output>{open ? 'on' : 'off'}</output>
    </>
  );
}

describe('Popover', () => {
  it('opens on click, names itself, links the trigger and moves focus inside', async () => {
    const user = userEvent.setup();
    render(demo());
    const trigger = screen.getByRole('button', { name: 'Open' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await user.click(trigger);
    const panel = screen.getByRole('dialog', { name: 'Filters' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' }));
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    render(demo());
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }));
  });

  it('closes on an outside press and leaves focus where the user went', async () => {
    const user = userEvent.setup();
    render(demo());
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Elsewhere' }));
  });

  it('stays open on a press inside the panel', async () => {
    const user = userEvent.setup();
    render(demo());
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('respects a controlled open prop and reports the requested change', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(demo({ open: false, onOpenChange }));
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('can be driven by the parent', async () => {
    const user = userEvent.setup();
    render(<Host />);
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('status').textContent).toBe('off');
  });
});

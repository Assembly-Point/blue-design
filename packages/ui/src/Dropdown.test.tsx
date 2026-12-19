import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dropdown } from './Dropdown';

function setup(extra: Partial<{ disabledSecond: boolean }> = {}) {
  const onSelect = { a: vi.fn(), b: vi.fn(), c: vi.fn(), d: vi.fn() };
  const user = userEvent.setup();
  render(
    <>
      <Dropdown
        label="More"
        items={[
          { id: 'a', label: 'Archive', onSelect: onSelect.a },
          { id: 'b', label: 'Banana', onSelect: onSelect.b, disabled: extra.disabledSecond },
          { id: 'c', label: 'Copy', onSelect: onSelect.c },
          { id: 'd', label: 'Delete', onSelect: onSelect.d },
        ]}
      />
      <button type="button">after</button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: 'More' });
  return { user, onSelect, trigger };
}

const item = (name: string) => screen.getByRole('menuitem', { name });

describe('Dropdown keyboard model', () => {
  it('Enter on the trigger opens and focuses the first item without selecting it', async () => {
    const { user, trigger, onSelect } = setup();
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(item('Archive'));
    expect(onSelect.a).not.toHaveBeenCalled();
  });

  it('a mouse open then Enter on the trigger does not fire an item', async () => {
    const { user, trigger, onSelect } = setup();
    await user.click(trigger);
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(onSelect.a).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('Space and ArrowDown open on the first item, ArrowUp on the last', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard(' ');
    expect(document.activeElement).toBe(item('Archive'));
    await user.keyboard('{Escape}');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(item('Archive'));
    await user.keyboard('{Escape}');
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(item('Delete'));
  });

  it('arrows wrap with real focus and a roving tabindex', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowUp}');
    expect(document.activeElement).toBe(item('Delete'));
    expect(item('Delete').getAttribute('tabindex')).toBe('0');
    expect(item('Archive').getAttribute('tabindex')).toBe('-1');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(item('Archive'));
    expect(item('Archive').hasAttribute('aria-current')).toBe(false);
  });

  it('Home and End jump to the ends', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{End}');
    expect(document.activeElement).toBe(item('Delete'));
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(item('Archive'));
  });

  it('typeahead focuses the matching item, and a typed prefix narrows it', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}d');
    expect(document.activeElement).toBe(item('Delete'));
    await user.keyboard('{Home}co');
    expect(document.activeElement).toBe(item('Copy'));
  });

  it('skips disabled items and never selects them', async () => {
    const { user, trigger, onSelect } = setup({ disabledSecond: true });
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.activeElement).toBe(item('Copy'));
    expect(item('Banana').getAttribute('aria-disabled')).toBe('true');
    await user.click(item('Banana'));
    expect(onSelect.b).not.toHaveBeenCalled();
  });

  it('Enter activates the focused item and returns focus to the trigger', async () => {
    const { user, trigger, onSelect } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelect.b).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('Space activates the focused item', async () => {
    const { user, trigger, onSelect } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{End} ');
    expect(onSelect.d).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(trigger);
  });

  it('Escape closes and returns focus to the trigger', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('Tab closes the menu and moves focus on', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{Tab}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }));
    expect(trigger).toBeTruthy();
  });

  it('an outside click closes without moving focus to the trigger', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'after' }));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'after' }));
  });

  it('a click on the trigger toggles it closed and keeps focus there', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole('menu')).toBeTruthy();
    trigger.focus();
    await user.click(trigger);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NotificationBell } from './Bell';
import { createNotificationStore } from './store';
import { createToastStore } from './toasts';

function setup() {
  const store = createNotificationStore();
  const toasts = createToastStore();
  store.notify({ title: 'Invoice paid', key: 'a' });
  store.notify({ title: 'Backup failed', level: 'error', key: 'b' });
  store.notify({ title: 'New comment', key: 'c' });
  render(<NotificationBell store={store} toasts={toasts} lang="en" />);
  return { store, toasts };
}

const open = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: /Notifications/ }));
const titles = () =>
  screen
    .queryAllByRole('listitem')
    .map((li) => within(li).getAllByRole('button')[0]?.textContent ?? '');

describe('NotificationBell', () => {
  it('shows the unread count on the bell', () => {
    setup();
    expect(screen.getByRole('button', { name: /3 unread/ })).toBeTruthy();
  });

  it('search narrows the list and the clear button restores it', async () => {
    const user = userEvent.setup();
    setup();
    await open(user);
    expect(titles()).toHaveLength(3);
    await user.type(screen.getByRole('searchbox', { name: 'Search notifications' }), 'backup');
    expect(titles()).toHaveLength(1);
    expect(titles()[0]).toContain('Backup failed');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(titles()).toHaveLength(3);
  });

  it('Clear all empties the inbox and the Undo snackbar brings every item back', async () => {
    const user = userEvent.setup();
    const { store, toasts } = setup();
    await open(user);
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(store.getState()).toHaveLength(0);
    const undo = toasts.getState()[0];
    expect(undo?.action?.label).toBe('Undo');
    act(() => undo?.action?.run());
    expect(store.getState()).toHaveLength(3);
  });

  it('Escape closes the panel', async () => {
    const user = userEvent.setup();
    setup();
    await open(user);
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Notifications' })).toBeNull();
  });
});

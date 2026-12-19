import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ToastHost } from './ToastHost';
import { createToastStore } from './toasts';

// The always-mounted screen-reader regions repeat each message: queries here look at the visible toasts.
const VISIBLE = { ignore: '.sr-only *, script, style' };

describe('ToastHost', () => {
  it('stacks the newest toast first and caps the visible stack at max', () => {
    const store = createToastStore();
    render(<ToastHost store={store} max={2} lang="en" />);
    act(() => {
      store.show({ title: 'First', ms: 0 });
      store.show({ title: 'Second', ms: 0 });
      store.show({ title: 'Third', ms: 0 });
    });
    const text = screen.getAllByText(/First|Second|Third/, VISIBLE).map((n) => n.textContent);
    expect(text).toEqual(['Third', 'Second']);
  });

  it('a snackbar error interrupts screen readers, other snackbars stay polite', () => {
    const store = createToastStore();
    render(<ToastHost store={store} variant="snackbar" lang="en" />);
    act(() => {
      store.show({ level: 'error', title: 'Upload failed', ms: 0 });
      store.show({ title: 'Saved', ms: 0 });
    });
    expect(screen.getByRole('alert').textContent).toContain('Upload failed');
    expect(screen.getByRole('status').textContent).toContain('Saved');
  });

  it('Undo runs the undo callback and removes the snackbar', async () => {
    const store = createToastStore();
    const onUndo = vi.fn();
    const user = userEvent.setup();
    render(<ToastHost store={store} lang="en" />);
    act(() => {
      store.undoable({ title: 'Item deleted', onUndo, label: 'Undo', ms: 0 });
    });
    expect(screen.getByText('Item deleted', VISIBLE)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Undo/ }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Item deleted', VISIBLE)).toBeNull();
  });

  it('announces the undo message without its buttons, and stays paused while focus moves between them', async () => {
    const store = createToastStore();
    const user = userEvent.setup();
    render(<ToastHost store={store} lang="en" />);
    act(() => {
      store.undoable({ title: 'Item deleted', onUndo: () => {}, label: 'Undo', ms: 5000 });
    });
    expect(screen.getByRole('status').textContent).toBe('Item deleted');
    await user.tab();
    await user.tab();
    expect(store.isPaused()).toBe(true);
  });

  it('the close button dismisses a toast', async () => {
    const store = createToastStore();
    const user = userEvent.setup();
    render(<ToastHost store={store} lang="en" />);
    act(() => {
      store.show({ title: 'Saved', ms: 0 });
    });
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(store.getState()).toHaveLength(0);
  });

  it('pauses the auto-dismiss clocks while the pointer is over the stack', async () => {
    const store = createToastStore();
    const user = userEvent.setup();
    render(<ToastHost store={store} lang="en" />);
    act(() => {
      store.show({ title: 'Hover me', ms: 5000 });
    });
    await user.hover(screen.getByText('Hover me', VISIBLE));
    expect(store.isPaused()).toBe(true);
    await user.unhover(screen.getByText('Hover me', VISIBLE));
    expect(store.isPaused()).toBe(false);
  });
});

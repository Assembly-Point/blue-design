import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToastStore } from './toasts';
import { registerUndoHandler, undoStore } from './undoStore';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('toasts.undoable with persist', () => {
  it('saves the undo, and Undo runs once and removes it', () => {
    const s = createToastStore();
    const onUndo = vi.fn();
    const id = s.undoable({
      title: 'Persist undo',
      onUndo,
      persist: { name: 'test.persist.a', payload: { n: 1 } },
    });
    const entry = undoStore.list().find((e) => e.handler === 'test.persist.a');
    expect(entry?.payload).toEqual({ n: 1 });
    s.getState()
      .find((t) => t.id === id)
      ?.action?.run();
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(undoStore.list().some((e) => e.handler === 'test.persist.a')).toBe(false);
  });

  it('after a reload, the named handler runs once with the saved payload', () => {
    const s = createToastStore();
    const received: unknown[] = [];
    registerUndoHandler('test.persist.b', (p) => received.push(p));
    s.undoable({
      title: 'Reload undo',
      onUndo: () => {},
      persist: { name: 'test.persist.b', payload: 7 },
    });
    const entry = undoStore.list().find((e) => e.handler === 'test.persist.b');
    expect(entry).toBeDefined();
    expect(entry && undoStore.undo(entry.id)).toBe(true);
    expect(received).toEqual([7]);
    expect(undoStore.undo(entry?.id ?? '')).toBe(false);
  });

  it('dismiss drops the saved undo without running onUndo or onCommit', () => {
    const s = createToastStore();
    const onUndo = vi.fn();
    const onCommit = vi.fn();
    const id = s.undoable({
      title: 'Dismiss undo',
      onUndo,
      onCommit,
      persist: { name: 'test.persist.c', payload: null },
    });
    s.dismiss(id);
    expect(undoStore.list().some((e) => e.handler === 'test.persist.c')).toBe(false);
    expect(onUndo).not.toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('running out the clock drops the saved undo and commits', () => {
    const s = createToastStore();
    const onCommit = vi.fn();
    s.undoable({
      title: 'Expire undo',
      onUndo: () => {},
      onCommit,
      ms: 1000,
      persist: { name: 'test.persist.d', payload: null },
    });
    vi.advanceTimersByTime(1001);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(undoStore.list().some((e) => e.handler === 'test.persist.d')).toBe(false);
  });
});

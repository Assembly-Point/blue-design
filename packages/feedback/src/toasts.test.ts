import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToastStore } from './toasts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('toast store', () => {
  it('expires after ms', () => {
    const s = createToastStore();
    s.show({ title: 'Hi', ms: 1000 });
    vi.advanceTimersByTime(999);
    expect(s.getState()).toHaveLength(1);
    vi.advanceTimersByTime(2);
    expect(s.getState()).toHaveLength(0);
  });

  it('ms 0 stays until dismissed', () => {
    const s = createToastStore();
    const id = s.show({ title: 'Sticky', ms: 0 });
    vi.advanceTimersByTime(60000);
    expect(s.getState()).toHaveLength(1);
    s.dismiss(id);
    expect(s.getState()).toHaveLength(0);
  });

  it('undo runs onUndo and never commits', () => {
    const s = createToastStore();
    const onUndo = vi.fn();
    const onCommit = vi.fn();
    const id = s.undoable({ title: 'Deleted', onUndo, onCommit });
    s.getState()
      .find((t) => t.id === id)
      ?.action?.run();
    vi.advanceTimersByTime(10000);
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onCommit).not.toHaveBeenCalled();
    expect(s.getState()).toHaveLength(0);
  });

  it('commits when the clock runs out', () => {
    const s = createToastStore();
    const onUndo = vi.fn();
    const onCommit = vi.fn();
    s.undoable({ title: 'Deleted', onUndo, onCommit, ms: 500 });
    vi.advanceTimersByTime(600);
    expect(onCommit).toHaveBeenCalledOnce();
    expect(onUndo).not.toHaveBeenCalled();
  });

  it('manual dismiss does not commit', () => {
    const s = createToastStore();
    const onCommit = vi.fn();
    const id = s.undoable({ title: 'x', onUndo: () => {}, onCommit });
    s.dismiss(id);
    vi.advanceTimersByTime(10000);
    expect(onCommit).not.toHaveBeenCalled();
  });
});

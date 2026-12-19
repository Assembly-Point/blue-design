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

  it('undo toast stays at least 10 s by default', () => {
    const s = createToastStore();
    s.undoable({ title: 'Deleted', onUndo: vi.fn() });
    vi.advanceTimersByTime(9999);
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

  it('folds identical toasts into one with a count and restarts the clock', () => {
    const s = createToastStore();
    const a = s.show({ title: 'Saved', ms: 1000 });
    vi.advanceTimersByTime(800);
    const b = s.show({ title: 'Saved', ms: 1000 });
    s.show({ title: 'Saved', ms: 1000 });
    expect(b).toBe(a);
    expect(s.getState()).toHaveLength(1);
    expect(s.getState()[0]?.count).toBe(3);
    vi.advanceTimersByTime(900);
    expect(s.getState()).toHaveLength(1);
    vi.advanceTimersByTime(200);
    expect(s.getState()).toHaveLength(0);
  });

  it('keeps different or actionable toasts apart', () => {
    const s = createToastStore();
    s.show({ title: 'A' });
    s.show({ title: 'A', level: 'error' });
    s.show({ title: 'A', body: 'x' });
    s.undoable({ title: 'A', onUndo: () => {} });
    s.undoable({ title: 'A', onUndo: () => {} });
    expect(s.getState()).toHaveLength(5);
  });

  it('manual dismiss does not commit', () => {
    const s = createToastStore();
    const onCommit = vi.fn();
    const id = s.undoable({ title: 'x', onUndo: () => {}, onCommit });
    s.dismiss(id);
    vi.advanceTimersByTime(10000);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('dismissAll empties the stack and stops every clock without onExpire', () => {
    const s = createToastStore();
    const onExpire = vi.fn();
    s.show({ title: 'a', ms: 1000, onExpire });
    s.show({ title: 'b', ms: 0 });
    s.dismissAll();
    expect(s.getState()).toHaveLength(0);
    vi.advanceTimersByTime(5000);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('errors default to 8000 ms, other levels to 4000 ms', () => {
    const s = createToastStore();
    s.show({ title: 'info' });
    s.show({ title: 'boom', level: 'error' });
    vi.advanceTimersByTime(4001);
    expect(s.getState().map((t) => t.title)).toEqual(['boom']);
    vi.advanceTimersByTime(3998);
    expect(s.getState()).toHaveLength(1);
    vi.advanceTimersByTime(2);
    expect(s.getState()).toHaveLength(0);
  });

  it('an explicit ms overrides the error default', () => {
    const s = createToastStore();
    s.show({ title: 'boom', level: 'error', ms: 1000 });
    vi.advanceTimersByTime(1000);
    expect(s.getState()).toHaveLength(0);
  });

  it('keeps at most 20 toasts and drops the oldest without running its onExpire', () => {
    const s = createToastStore();
    const onExpire = vi.fn();
    s.show({ title: 'oldest', ms: 1000, onExpire });
    for (let i = 1; i <= 20; i++) s.show({ title: `t${i}`, ms: 0 });
    const titles = s.getState().map((t) => t.title);
    expect(s.getState()).toHaveLength(20);
    expect(titles[0]).toBe('t1');
    expect(titles).not.toContain('oldest');
    vi.advanceTimersByTime(5000);
    expect(onExpire).not.toHaveBeenCalled();
    expect(s.getState()).toHaveLength(20);
  });
});

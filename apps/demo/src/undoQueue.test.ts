import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UndoQueue } from './undoQueue';

describe('UndoQueue', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('commits only the chosen item after the delay', () => {
    const q = new UndoQueue(1000);
    const removed: string[] = [];
    q.schedule('a', () => removed.push('a'));
    vi.advanceTimersByTime(1000);
    expect(removed).toEqual(['a']);
  });

  it('undo cancels that item and leaves the others scheduled', () => {
    const q = new UndoQueue(1000);
    const removed: string[] = [];
    q.schedule('a', () => removed.push('a'));
    q.schedule('b', () => removed.push('b'));
    expect(q.undo('a')).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(removed).toEqual(['b']);
    expect(q.undo('a')).toBe(false);
  });

  it('flush commits everything waiting', () => {
    const q = new UndoQueue(1000);
    const removed: string[] = [];
    q.schedule('a', () => removed.push('a'));
    q.schedule('b', () => removed.push('b'));
    q.flush();
    expect(removed.sort()).toEqual(['a', 'b']);
    vi.advanceTimersByTime(2000);
    expect(removed).toHaveLength(2);
  });
});

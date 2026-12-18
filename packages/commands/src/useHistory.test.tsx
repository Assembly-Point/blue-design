import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useHistory } from './useHistory';

afterEach(() => {
  document.body.innerHTML = '';
});

const key = (init: KeyboardEventInit, target: EventTarget = document) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));

describe('useHistory', () => {
  it('starts at the initial state with nothing to undo or redo', () => {
    const { result } = renderHook(() => useHistory('a'));
    expect(result.current.state).toBe('a');
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('records new states and walks back and forth through them', () => {
    const { result } = renderHook(() => useHistory('a'));
    act(() => result.current.set('b', 'to b'));
    act(() => result.current.set('c', 'to c'));
    expect(result.current.state).toBe('c');
    expect(result.current.canUndo).toBe(true);

    act(() => result.current.undo());
    expect(result.current.state).toBe('b');
    expect(result.current.canRedo).toBe(true);

    act(() => result.current.redo());
    expect(result.current.state).toBe('c');
  });

  it('jumps straight to an earlier entry by id', () => {
    const { result } = renderHook(() => useHistory('a'));
    act(() => result.current.set('b', 'to b'));
    act(() => result.current.set('c', 'to c'));
    const first = result.current.entries[0];
    if (!first) throw new Error('no history entries');
    act(() => result.current.jump(first.id));
    expect(result.current.state).toBe('a');
    expect(result.current.canRedo).toBe(true);
  });

  it('does not record a state that equals the current one when eq says so', () => {
    const { result } = renderHook(() => useHistory({ n: 1 }, { eq: (x, y) => x.n === y.n }));
    act(() => result.current.set({ n: 1 }, 'same'));
    expect(result.current.canUndo).toBe(false);
    act(() => result.current.set({ n: 2 }, 'new'));
    expect(result.current.canUndo).toBe(true);
  });

  it('undoes on Ctrl+Z and redoes on Ctrl+Shift+Z and Ctrl+Y', () => {
    const { result } = renderHook(() => useHistory(0));
    act(() => result.current.set(1, 'one'));
    act(() => result.current.set(2, 'two'));

    act(() => key({ key: 'z', ctrlKey: true }));
    expect(result.current.state).toBe(1);

    act(() => key({ key: 'Z', ctrlKey: true, shiftKey: true }));
    expect(result.current.state).toBe(2);

    act(() => key({ key: 'z', ctrlKey: true }));
    act(() => key({ key: 'y', metaKey: true }));
    expect(result.current.state).toBe(2);
  });

  it('leaves Ctrl+Z alone inside a text field, which has its own undo', () => {
    const { result } = renderHook(() => useHistory(0));
    act(() => result.current.set(1, 'one'));
    const input = document.createElement('input');
    document.body.appendChild(input);
    act(() => key({ key: 'z', ctrlKey: true }, input));
    expect(result.current.state).toBe(1);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { getUpdateWaiting, setUpdateWaiting, subscribeUpdateWaiting } from './update-store';

afterEach(() => setUpdateWaiting(null));

describe('update-store', () => {
  it('starts with no update waiting', () => {
    expect(getUpdateWaiting()).toBeNull();
  });

  it('keeps the apply callback until it is cleared', () => {
    const apply = vi.fn();
    setUpdateWaiting(apply);
    expect(getUpdateWaiting()).toBe(apply);
    setUpdateWaiting(null);
    expect(getUpdateWaiting()).toBeNull();
  });

  it('notifies subscribers on change and stops after unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeUpdateWaiting(listener);
    setUpdateWaiting(() => {});
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setUpdateWaiting(null);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

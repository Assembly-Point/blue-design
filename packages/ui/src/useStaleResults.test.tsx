import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStaleResults } from './useStaleResults';

describe('useStaleResults', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps the old value while pending and dims only after the delay', () => {
    const { result, rerender } = renderHook(({ v, p }) => useStaleResults(v, p, 180), {
      initialProps: { v: ['a'], p: false },
    });
    rerender({ v: ['b'], p: true });
    expect(result.current.shown).toEqual(['a']);
    expect(result.current.refreshing).toBe(false);
    act(() => vi.advanceTimersByTime(200));
    expect(result.current.refreshing).toBe(true);
    expect(result.current.shown).toEqual(['a']);
  });

  it('never dims when the answer arrives before the delay', () => {
    const { result, rerender } = renderHook(({ v, p }) => useStaleResults(v, p, 180), {
      initialProps: { v: ['a'], p: false },
    });
    rerender({ v: ['b'], p: true });
    act(() => vi.advanceTimersByTime(100));
    rerender({ v: ['b'], p: false });
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.refreshing).toBe(false);
    expect(result.current.shown).toEqual(['b']);
  });
});

import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useBurnInShift } from './useBurnInShift';

describe('useBurnInShift', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.removeAttribute('data-motion');
  });

  it('translates by the offset for the current hour and eases the move', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 21, 10, 0, 0) });
    const { result } = renderHook(() => useBurnInShift(16, 0, 0));
    expect(result.current.style.translate).toBe(`${result.current.x}px ${result.current.y}px`);
    expect(String(result.current.style.transition)).toContain('translate');
  });

  it('moves at once, without a transition, when motion is reduced', () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const { result } = renderHook(() => useBurnInShift());
    expect(result.current.style.transition).toBe('none');
    expect(result.current.style.translate).toBeDefined();
  });
});

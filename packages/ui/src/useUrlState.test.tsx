import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUrlState } from './useUrlState';

describe('useUrlState', () => {
  beforeEach(() => history.replaceState(null, '', '/page'));

  it('restores the value from the URL on first render', () => {
    history.replaceState(null, '', '/page?tab=occ');
    const { result } = renderHook(() => useUrlState('tab', 'all'));
    expect(result.current[0]).toBe('occ');
  });

  it('replaces by default and omits the default value', () => {
    const before = history.length;
    const { result } = renderHook(() => useUrlState('tab', 'all'));
    act(() => result.current[1]('occ'));
    expect(location.search).toBe('?tab=occ');
    expect(history.length).toBe(before);
    act(() => result.current[1]('all'));
    expect(location.search).toBe('');
  });

  it('pushes a new entry only when asked', () => {
    const before = history.length;
    const { result } = renderHook(() => useUrlState('q', ''));
    act(() => result.current[1]('abc', { push: true }));
    expect(history.length).toBe(before + 1);
    expect(location.search).toBe('?q=abc');
  });
});

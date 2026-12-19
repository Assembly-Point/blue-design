import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { motionReduced } from './motionPref';
import { ripple } from './ripple';
import { useReducedMotion } from './useReducedMotion';

const root = document.documentElement;

beforeEach(() => {
  // OS setting off, so only the in-app attributes decide.
  vi.spyOn(window, 'matchMedia').mockImplementation(
    () =>
      ({
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
});
afterEach(() => {
  root.removeAttribute('data-motion');
  root.removeAttribute('data-perf-motion');
  vi.restoreAllMocks();
});

describe('motionReduced', () => {
  it('follows the Appearance choice and economy mode, not balanced mode', () => {
    expect(motionReduced()).toBe(false);
    root.setAttribute('data-perf-motion', 'reduced');
    expect(motionReduced()).toBe(false);
    root.setAttribute('data-perf-motion', 'off');
    expect(motionReduced()).toBe(true);
    root.removeAttribute('data-perf-motion');
    root.setAttribute('data-motion', 'reduce');
    expect(motionReduced()).toBe(true);
  });

  it('stops the press ripple when motion is reduced in Appearance', () => {
    const host = document.createElement('button');
    document.body.append(host);
    root.setAttribute('data-motion', 'reduce');
    ripple(host, 5, 5);
    expect(host.childElementCount).toBe(0);
    host.remove();
  });
});

describe('useReducedMotion', () => {
  it('updates when the Appearance setting changes on <html>', async () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    await act(async () => {
      root.setAttribute('data-motion', 'reduce');
      await Promise.resolve();
    });
    expect(result.current).toBe(true);
  });
});

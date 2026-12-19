// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Splash } from './Splash';

beforeEach(() => {
  vi.useFakeTimers();
  sessionStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
});

/** Shows the splash past its delay, as on a slow cold start. */
function slowStart() {
  render(<Splash ready={false} delayMs={10} build="v0.2.0, built 3 h ago" />);
  act(() => {
    vi.advanceTimersByTime(20);
  });
}

describe('Splash', () => {
  it('shows the build line once loading is slow', () => {
    slowStart();
    expect(screen.getByText('v0.2.0, built 3 h ago')).toBeTruthy();
  });

  it('ignores a modifier key alone, and skips on any other key', () => {
    slowStart();
    fireEvent.keyDown(window, { key: 'Control' });
    expect(screen.queryByRole('status')).not.toBeNull();
    fireEvent.keyDown(window, { key: 'a' });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('skips on a tap', () => {
    slowStart();
    fireEvent.pointerDown(window);
    expect(screen.queryByRole('status')).toBeNull();
  });
});

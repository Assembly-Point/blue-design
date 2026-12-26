import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HoldButton } from './HoldButton';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('HoldButton', () => {
  it('fires once after the hold and not on a short press', () => {
    const onFire = vi.fn();
    render(
      <HoldButton onFire={onFire} holdMs={500}>
        Hold
      </HoldButton>,
    );
    const button = screen.getByRole('button');
    fireEvent.pointerDown(button, { button: 0 });
    act(() => vi.advanceTimersByTime(200));
    fireEvent.pointerUp(button);
    act(() => vi.advanceTimersByTime(1000));
    expect(onFire).not.toHaveBeenCalled();
    fireEvent.pointerDown(button, { button: 0 });
    act(() => vi.advanceTimersByTime(600));
    expect(onFire).toHaveBeenCalledOnce();
  });
});

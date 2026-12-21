import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NavAction } from './navInput';
import { useNavInput } from './useNavInput';

const press = (key: string, target: EventTarget = window, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
};

describe('useNavInput keyboard', () => {
  it('reports navigation keys and cancels the default when the handler used them', () => {
    const seen: [NavAction, string][] = [];
    renderHook(() =>
      useNavInput((action, source) => {
        seen.push([action, source]);
        return action === 'down';
      }),
    );
    expect(press('ArrowDown').defaultPrevented).toBe(true);
    expect(press('ArrowLeft').defaultPrevented).toBe(false);
    expect(seen).toEqual([
      ['down', 'key'],
      ['left', 'key'],
    ]);
  });

  it('ignores keys typed in a text field, and shortcuts with a modifier', () => {
    const onAction = vi.fn();
    renderHook(() => useNavInput(onAction));
    const input = document.body.appendChild(document.createElement('input'));
    press('ArrowDown', input);
    press('ArrowDown', window, { ctrlKey: true });
    expect(onAction).not.toHaveBeenCalled();
    input.remove();
  });

  it('leaves Enter on a button to the browser but still takes arrows from it', () => {
    const onAction = vi.fn();
    renderHook(() => useNavInput(onAction));
    const button = document.body.appendChild(document.createElement('button'));
    press('Enter', button);
    expect(onAction).not.toHaveBeenCalled();
    press('ArrowRight', button);
    expect(onAction).toHaveBeenCalledWith('right', 'key');
    button.remove();
  });

  it('takes WASD only when asked, and nothing when disabled', () => {
    const onAction = vi.fn();
    const { rerender } = renderHook(
      (props: { wasd: boolean; enabled: boolean }) => useNavInput(onAction, props),
      {
        initialProps: { wasd: false, enabled: true },
      },
    );
    press('w');
    expect(onAction).not.toHaveBeenCalled();
    rerender({ wasd: true, enabled: true });
    press('w');
    expect(onAction).toHaveBeenCalledWith('up', 'key');
    onAction.mockClear();
    rerender({ wasd: true, enabled: false });
    press('ArrowUp');
    expect(onAction).not.toHaveBeenCalled();
  });

  it('stops listening on unmount', () => {
    const onAction = vi.fn();
    const { unmount } = renderHook(() => useNavInput(onAction));
    unmount();
    press('ArrowUp');
    expect(onAction).not.toHaveBeenCalled();
  });
});

describe('useNavInput gamepad', () => {
  let frames: FrameRequestCallback[] = [];
  let pressed: number[] = [];

  beforeEach(() => {
    frames = [];
    pressed = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => {
      frames = [];
    });
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [
        {
          connected: true,
          axes: [0, 0],
          buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) })),
        },
      ],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'getGamepads');
  });

  const runFrame = (now: number) => {
    const next = frames.shift();
    act(() => next?.(now));
  };

  it('fires a held button once, then repeats a direction after the first delay', () => {
    const seen: string[] = [];
    renderHook(() =>
      useNavInput((action, source) => void seen.push(`${action}:${source}`), {
        timing: { firstDelay: 300, repeat: 100 },
      }),
    );
    pressed = [13, 0];
    runFrame(0);
    expect(seen).toEqual(['down:pad', 'select:pad']);
    runFrame(100);
    expect(seen).toHaveLength(2);
    runFrame(300);
    expect(seen).toEqual(['down:pad', 'select:pad', 'down:pad']);
  });

  it('stops asking for frames once the pad is gone', () => {
    renderHook(() => useNavInput(vi.fn()));
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [null] });
    runFrame(0);
    expect(frames).toHaveLength(0);
  });

  it('does not poll when gamepad support is switched off', () => {
    renderHook(() => useNavInput(vi.fn(), { gamepad: false }));
    expect(frames).toHaveLength(0);
  });
});

/**
 * useNavInput.ts: lets a screen react to navigation actions from the keyboard and a gamepad.
 *
 * Where it lives: packages/ui, built on navInput.ts. Use it for a screen that is driven from a
 * distance (a kiosk menu, a TV view, a projector page). Everyday pages do not need it: native focus,
 * Tab and the arrow keys of Dropdown and Tabs already cover them.
 * What it does: calls onAction(action, source) for each key press and each gamepad step. The handler
 * returns true when it used the action, and the key's default (scrolling, for example) is then
 * cancelled. The gamepad is read only while a controller is connected and the page is visible.
 * Gotcha: keys typed in a text field are ignored, and Enter or Space on a button or link is left to
 * the browser so the control still activates once, not twice.
 */
import { useEffect, useRef } from 'react';
import {
  createPadRepeater,
  keyToNavAction,
  type NavAction,
  padToNavActions,
  type RepeatTiming,
} from './navInput';

export type NavSource = 'key' | 'pad';

export interface UseNavInputOptions {
  /** Turn listening off without unmounting. Default true. */
  enabled?: boolean;
  /** Also map W, A, S, D to the directions. Only for screens with no text input. Default false. */
  wasd?: boolean;
  /** Read a connected gamepad. Default true. */
  gamepad?: boolean;
  /** First delay and repeat gap for a held direction on the gamepad. */
  timing?: RepeatTiming;
}

const EDITABLE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
const ACTIVATABLE = 'button, a[href], summary, [role="button"], [role="menuitem"], [role="tab"]';

function closest(target: EventTarget | null, selector: string): boolean {
  return target instanceof Element && target.closest(selector) !== null;
}

/** True when the browser already handles this key on the focused element. */
function leftToBrowser(event: KeyboardEvent): boolean {
  if (closest(event.target, EDITABLE)) return true;
  return (event.key === 'Enter' || event.key === ' ') && closest(event.target, ACTIVATABLE);
}

function connectedPad(): Gamepad | undefined {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function')
    return undefined;
  return Array.from(navigator.getGamepads()).find((pad): pad is Gamepad => pad?.connected === true);
}

export function useNavInput(
  onAction: (action: NavAction, source: NavSource) => boolean | undefined,
  { enabled = true, wasd = false, gamepad = true, timing }: UseNavInputOptions = {},
): void {
  const handler = useRef(onAction);
  handler.current = onAction;
  const first = timing?.firstDelay;
  const repeat = timing?.repeat;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const action = keyToNavAction(event.key, { wasd });
      if (!action || leftToBrowser(event)) return;
      if (handler.current(action, 'key') === true) event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, wasd]);

  useEffect(() => {
    if (!enabled || !gamepad) return;
    const repeater = createPadRepeater({ firstDelay: first, repeat });
    let frame = 0;

    const tick = (now: number) => {
      const pad = connectedPad();
      if (!pad) {
        repeater.reset();
        frame = 0;
        return;
      }
      if (!document.hidden) {
        for (const action of repeater.step(padToNavActions(pad), now))
          handler.current(action, 'pad');
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    window.addEventListener('gamepadconnected', start);
    start();
    return () => {
      window.removeEventListener('gamepadconnected', start);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, gamepad, first, repeat]);
}

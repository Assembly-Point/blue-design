/**
 * navInput.ts: one set of navigation actions for the keyboard and a gamepad, free of React.
 *
 * Where it lives: packages/ui, next to menuKeys. useNavInput.tsx wires it to the window.
 * Context: ported from the Chess table app, where a settings menu is driven from across the room
 * with a controller. A kiosk, a TV view or a projector screen needs the same eight verbs whatever
 * the device, so screens ask for "down" or "select" and never for a key code or a button number.
 * What it implements: keyToNavAction, padToNavActions (standard-mapping gamepad) and
 * createPadRepeater, which makes a held direction fire once, wait, then repeat like a console menu.
 * Gotcha: WASD is opt-in. It would swallow letters in a text field, so only turn it on in a screen
 * that has no text input. Select and back never repeat, so holding A cannot trigger twice.
 */

export const NAV_ACTIONS = [
  'up',
  'down',
  'left',
  'right',
  'select',
  'back',
  'prev',
  'next',
] as const;
export type NavAction = (typeof NAV_ACTIONS)[number];

const KEYS: Readonly<Record<string, NavAction>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Enter: 'select',
  ' ': 'select',
  Escape: 'back',
  Backspace: 'back',
  PageUp: 'prev',
  PageDown: 'next',
};

const WASD: Readonly<Record<string, NavAction>> = {
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

/** The action a key asks for, or null when it is not a navigation key. `key` is KeyboardEvent.key. */
export function keyToNavAction(key: string, options: { wasd?: boolean } = {}): NavAction | null {
  const fromKeys = KEYS[key];
  if (fromKeys) return fromKeys;
  return options.wasd ? (WASD[key.toLowerCase()] ?? null) : null;
}

/** The part of a Gamepad that padToNavActions reads, so tests can pass plain objects. */
export interface PadState {
  buttons: readonly { pressed: boolean }[];
  axes: readonly number[];
}

/** A stick must pass this far from centre to count as a direction. */
export const STICK_THRESHOLD = 0.6;

/**
 * Standard mapping: D-pad 12 to 15 or the left stick for directions, A (0) and Start (9) select,
 * B (1) back, left bumper (4) previous, right bumper (5) next.
 */
export function padToNavActions(pad: PadState): NavAction[] {
  const pressed = (index: number) => pad.buttons[index]?.pressed === true;
  const x = pad.axes[0] ?? 0;
  const y = pad.axes[1] ?? 0;
  const out: NavAction[] = [];
  if (pressed(12) || y < -STICK_THRESHOLD) out.push('up');
  if (pressed(13) || y > STICK_THRESHOLD) out.push('down');
  if (pressed(14) || x < -STICK_THRESHOLD) out.push('left');
  if (pressed(15) || x > STICK_THRESHOLD) out.push('right');
  if (pressed(0) || pressed(9)) out.push('select');
  if (pressed(1)) out.push('back');
  if (pressed(4)) out.push('prev');
  if (pressed(5)) out.push('next');
  return out;
}

export interface PadRepeater {
  /** Actions to fire at time `now` (ms) for the actions currently held. */
  step(held: readonly NavAction[], now: number): NavAction[];
  /** Forgets everything held, for when the pad disconnects. */
  reset(): void;
}

/** Delay before the first repeat and the gap between repeats, in milliseconds. */
export interface RepeatTiming {
  firstDelay?: number;
  repeat?: number;
}

/**
 * Edge-triggered with auto-repeat: a newly held action fires at once, a held direction fires again
 * after `firstDelay` and then every `repeat` ms. Select and back fire once per press.
 */
export function createPadRepeater({
  firstDelay = 380,
  repeat = 110,
}: RepeatTiming = {}): PadRepeater {
  const due = new Map<NavAction, number>();
  return {
    step(held, now) {
      const active = new Set(held);
      const fire: NavAction[] = [];
      for (const action of active) {
        const next = due.get(action);
        if (next === undefined) {
          fire.push(action);
          due.set(action, now + firstDelay);
        } else if (now >= next && action !== 'select' && action !== 'back') {
          fire.push(action);
          due.set(action, now + repeat);
        }
      }
      for (const action of [...due.keys()]) if (!active.has(action)) due.delete(action);
      return fire;
    },
    reset() {
      due.clear();
    },
  };
}

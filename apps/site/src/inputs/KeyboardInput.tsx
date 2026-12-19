/**
 * KeyboardInput.tsx: the /demo/inputs/keyboard page, a visual keyboard that lights the keys you hold.
 *
 * Where it lives: apps/site/src/inputs. Reads window keydown and keyup, so it works wherever focus is.
 * What it does: draws a QWERTY layout by key code (KeyA, Digit1, ArrowUp...), so the layout does not
 * depend on the language of the keyboard. Keys held down light up; the last key pressed is shown.
 * Gotcha: on a phone the on-screen keyboard often sends no per-key codes, so the hint says so.
 */
import { useEffect, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Readout, Stage } from './shared';

const letters = (s: string) => s.split('').map((c) => `Key${c}`);

// Every key a full keyboard has, so a press always lights something. The navigation
// cluster and the function row are drawn in the same rows as the main block.
const FUNCTION_KEYS = Array.from({ length: 12 }, (_, i) => `F${i + 1}`);

const ROWS: string[][] = [
  ['Escape', ...FUNCTION_KEYS],
  [
    'Backquote',
    'Digit1',
    'Digit2',
    'Digit3',
    'Digit4',
    'Digit5',
    'Digit6',
    'Digit7',
    'Digit8',
    'Digit9',
    'Digit0',
    'Minus',
    'Equal',
    'Backspace',
    'Insert',
    'Home',
    'PageUp',
  ],
  [
    'Tab',
    ...letters('QWERTYUIOP'),
    'BracketLeft',
    'BracketRight',
    'Backslash',
    'Delete',
    'End',
    'PageDown',
  ],
  ['CapsLock', ...letters('ASDFGHJKL'), 'Semicolon', 'Quote', 'Enter'],
  ['ShiftLeft', ...letters('ZXCVBNM'), 'Comma', 'Period', 'Slash', 'ShiftRight'],
  [
    'ControlLeft',
    'MetaLeft',
    'AltLeft',
    'Space',
    'AltRight',
    'MetaRight',
    'ContextMenu',
    'ControlRight',
    'ArrowLeft',
    'ArrowUp',
    'ArrowDown',
    'ArrowRight',
  ],
];

// Keys whose label is a symbol or a short word, and keys that take more room than a letter.
const LABEL: Record<string, string> = {
  Escape: 'Esc',
  Backspace: '⌫',
  Tab: '⇥',
  CapsLock: '⇪',
  ShiftLeft: '⇧',
  ShiftRight: '⇧',
  Enter: '↵',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  ArrowLeft: '←',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowRight: '→',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backquote: '`',
  Insert: 'Ins',
  Delete: 'Del',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  MetaLeft: 'Win',
  MetaRight: 'Win',
  ContextMenu: 'Menu',
};
const WIDTH: Record<string, number> = {
  Backspace: 2,
  Tab: 1.5,
  CapsLock: 1.75,
  Enter: 2,
  ShiftLeft: 2.25,
  ShiftRight: 2.75,
  ControlLeft: 1.25,
  ControlRight: 1.25,
  AltLeft: 1.25,
  AltRight: 1.25,
  Space: 6,
};

const labelOf = (code: string, space: string) =>
  code === 'Space' ? space : (LABEL[code] ?? code.replace(/^Key|^Digit/, ''));

export function KeyboardInput() {
  const t = useInputsT();
  const [held, setHeld] = useState<Set<string>>(() => new Set());
  const [last, setLast] = useState<{ key: string; code: string } | null>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      setHeld((h) => (h.has(e.code) ? h : new Set(h).add(e.code)));
      setLast({ key: e.key, code: e.code });
    };
    const up = (e: KeyboardEvent) =>
      setHeld((h) => {
        if (!h.has(e.code)) return h;
        const next = new Set(h);
        next.delete(e.code);
        return next;
      });
    const clear = () => setHeld(new Set());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);

  const heldNames = [...held].map((c) => labelOf(c, t('Inputs.Keyboard.Space')));

  return (
    <InputsPage title={t('Inputs.Keyboard.Title')} lead={t('Inputs.Keyboard.Lead')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Readout
          label={t('Inputs.Keyboard.Last')}
          value={last?.key ?? t('Inputs.Keyboard.Nothing')}
        />
        <Readout
          label={t('Inputs.Keyboard.Code')}
          value={last?.code ?? t('Inputs.Keyboard.Nothing')}
        />
        <Readout
          label={t('Inputs.Keyboard.Held')}
          value={heldNames.length ? heldNames.join(' + ') : t('Inputs.Keyboard.Nothing')}
        />
      </div>
      {/* A wide keyboard scrolls sideways, so the stage takes focus for keyboard users. */}
      <Stage className="overflow-x-auto" scroll>
        <div className="flex min-w-[44rem] flex-col gap-1.5">
          {ROWS.map((row) => (
            <div key={row.join(',')} className="flex gap-1.5">
              {row.map((code) => {
                const on = held.has(code);
                return (
                  <div
                    key={code}
                    data-code={code}
                    data-held={on ? 'true' : undefined}
                    style={{ flex: WIDTH[code] ?? 1 }}
                    className={`flex h-9 min-w-0 items-center justify-center rounded-blue-design-sm border border-line text-xs font-semibold transition-colors ${
                      on ? 'bg-acc-solid text-acc-fg' : 'bg-panel'
                    }`}
                  >
                    <span
                      className={
                        /^(Home|End|Page|Insert|Delete|Context)/.test(code)
                          ? 'text-[0.65rem]'
                          : undefined
                      }
                    >
                      {labelOf(code, t('Inputs.Keyboard.Space'))}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Stage>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{t('Inputs.Keyboard.Hint')}</p>
    </InputsPage>
  );
}

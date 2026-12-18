/**
 * buttonLabel.ts: keeps a button the same size when its label changes, without ever cutting the label.
 *
 * Where it lives: packages/ui. Button.tsx calls useButtonLabelFit on every button, so the rule
 * applies to all of them without each screen opting in.
 *
 * What it does: the button gets a min-width equal to the widest label it has shown so far (measured
 * with its full text). A shorter label keeps that width, so neighbours never move; a longer label
 * widens the button once and the new width is kept. The label is never shrunk or truncated.
 *
 * Worth knowing: the lock is measured again once web fonts have loaded, because the fallback font
 * is narrower and would under-measure the first labels. A new language is not a changed label: when
 * `resetKey` (the locale) changes, the lock is dropped and measured again, so a "FR" button locked
 * in English does not keep a width meant for "English".
 */
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

export function useButtonLabelFit(
  boxRef: RefObject<HTMLElement | null>,
  labelRef: RefObject<HTMLElement | null>,
  resetKey?: string,
): void {
  const lockedWidth = useRef<number | undefined>(undefined);
  const lastText = useRef<string | undefined>(undefined);
  const lastKey = useRef<string | undefined>(resetKey);

  // Every render: a changed label may widen the lock, a shorter one keeps it.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const label = labelRef.current;
    if (!box || !label) return;
    if (resetKey !== lastKey.current) {
      // Every label was rewritten in another language: forget the old size.
      lastKey.current = resetKey;
      lockedWidth.current = undefined;
      lastText.current = undefined;
    }
    const text = label.textContent ?? '';
    if (text === '') {
      // Icon-only buttons already have a fixed square size.
      box.style.minWidth = '';
      lockedWidth.current = undefined;
      lastText.current = undefined;
      return;
    }
    if (text !== lastText.current) {
      lastText.current = text;
      lockedWidth.current = Math.max(lockedWidth.current ?? 0, naturalWidth(box));
    }
    applyLock(box, lockedWidth.current);
  });

  // Fonts load after the first render: measure again so the lock uses the real font.
  useEffect(() => {
    let active = true;
    void document.fonts?.ready.then(() => {
      const box = boxRef.current;
      const label = labelRef.current;
      if (!active || !box || !label?.textContent) return;
      lockedWidth.current = Math.max(lockedWidth.current ?? 0, naturalWidth(box));
      applyLock(box, lockedWidth.current);
    });
    return () => {
      active = false;
    };
  }, [boxRef, labelRef]);
}

/**
 * The width the button wants with its full label, measured without the lock.
 * max-content and flex-shrink 0 matter: a button in a flex row is otherwise squeezed by its
 * parent, and the lock would be taken from the squeezed width.
 */
function naturalWidth(box: HTMLElement): number {
  box.style.width = 'max-content';
  box.style.minWidth = '';
  box.style.flexShrink = '0';
  const width = box.getBoundingClientRect().width;
  box.style.width = '';
  box.style.flexShrink = '';
  return width;
}

/** Keeps the button at least as wide as its widest label. Width stays content-driven, so text is never cut. */
function applyLock(box: HTMLElement, width: number | undefined): void {
  box.style.minWidth = width === undefined ? '' : `${width}px`;
}

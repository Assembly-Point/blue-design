/**
 * buttonLabel.ts: keeps a button the same size when its label changes.
 *
 * Where it lives: packages/ui. Button.tsx calls useButtonLabelFit on every button, so the rule
 * applies to all of them without each screen opting in.
 *
 * What it does: the first time a label is shown, the button's width is locked to what it measured.
 * A later label, longer or shorter, keeps that width: the label shrinks (see buttonFit.ts) and,
 * past the smallest readable size, is cut with an ellipsis. The lock is measured again when the
 * button's parent resizes, so buttons that stretch with their container still follow it.
 *
 * Worth knowing: the lock is a plain inline width, so a button whose parent changes size only
 * re-locks on the parent's resize event. Nothing here runs without a ResizeObserver (old webviews).
 * A new language is not a changed label: when `resetKey` (the locale) changes, the lock is dropped and
 * measured again, so a "FR" button locked in English no longer cuts "EN" to "E..." in French.
 */
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { fitScale } from './buttonFit';

export function useButtonLabelFit(
  boxRef: RefObject<HTMLElement | null>,
  labelRef: RefObject<HTMLElement | null>,
  resetKey?: string,
): void {
  const lockedWidth = useRef<number | undefined>(undefined);
  const lastText = useRef<string | undefined>(undefined);
  const lastKey = useRef<string | undefined>(resetKey);

  // Every render: a changed label takes the lock the button had before it changed.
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
      box.style.width = '';
      box.style.minWidth = '';
      box.style.maxWidth = '';
      lockedWidth.current = undefined;
      lastText.current = undefined;
      return;
    }
    if (text !== lastText.current) {
      lastText.current = text;
      if (lockedWidth.current === undefined) lockedWidth.current = naturalWidth(box, label);
    }
    applyLock(box, label, lockedWidth.current);
  });

  useEffect(() => {
    const box = boxRef.current;
    const parent = box?.parentElement;
    if (!box || !parent || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const label = labelRef.current;
      if (!label?.textContent) return;
      lockedWidth.current = naturalWidth(box, label);
      applyLock(box, label, lockedWidth.current);
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [boxRef, labelRef]);
}

/**
 * The width the button wants with its full label, measured without the lock or any shrink.
 * max-content and flex-shrink 0 matter: a button in a flex row is otherwise squeezed by its
 * parent, and the lock would be taken from the squeezed width.
 */
function naturalWidth(box: HTMLElement, label: HTMLElement): number {
  box.style.width = 'max-content';
  box.style.minWidth = '';
  box.style.maxWidth = '';
  box.style.flexShrink = '0';
  label.style.fontSize = '';
  const width = box.getBoundingClientRect().width;
  box.style.flexShrink = '';
  return width;
}

/** Locks the button to width (min and max, so a parent cannot squeeze it) and fits the label. */
function applyLock(box: HTMLElement, label: HTMLElement, width: number | undefined): void {
  if (width === undefined) return;
  box.style.width = `${width}px`;
  box.style.minWidth = `${width}px`;
  box.style.maxWidth = `${width}px`;
  label.style.fontSize = '';
  const scale = fitScale(label.scrollWidth, label.clientWidth);
  label.style.fontSize = scale < 1 ? `${scale}em` : '';
}

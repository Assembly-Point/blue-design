/**
 * dom.ts: turns real user input into sound events
 * Sounds should respond to what the person does (clicks, toggles, hover, scroll, typing) without each component wiring its own sound.
 * installDom listens to the page once and emits "ui:*" events on the audio engine, which then decides which sound to play.
 * The interactive selector lists buttons, links, switches, tabs and anything tagged data-sfx, so custom controls get sounds for free.
 * Options let an app turn off hover sounds, scroll ticks or keyboard sounds, and scrollPx sets how far a scroll tick travels.
 */

import type { AudioEngine } from './engine';

export interface DomOptions {
  /** Pixels scrolled per tick sound. Default 90. */
  scrollPx?: number;
  hover?: boolean;
  keys?: boolean;
}

const INTERACTIVE =
  'button,a[href],summary,select,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],input[type=checkbox],input[type=radio],input[type=range],[data-sfx]';

/**
 * Wire real user input to "ui:*" events: click, toggle, hover, scroll and typing.
 * Put `data-sfx="name"` on an element to pick its sound, or `data-sfx="off"` to keep it silent.
 */
export function installDom(
  engine: AudioEngine,
  root: Document | HTMLElement = document,
  o: DomOptions = {},
): () => void {
  const scrollPx = o.scrollPx ?? 90;
  const off: (() => void)[] = [];
  const add = <K extends keyof DocumentEventMap>(
    type: K,
    fn: (e: DocumentEventMap[K]) => void,
    opts: AddEventListenerOptions = { capture: true, passive: true },
  ) => {
    root.addEventListener(type, fn as EventListener, opts);
    off.push(() => root.removeEventListener(type, fn as EventListener, opts));
  };

  const target = (e: Event): HTMLElement | null => {
    const el = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
    if (!el || el.matches(':disabled,[aria-disabled=true]')) return null;
    if (el.closest('[data-sfx=off]') || el.dataset.sfx === 'off') return null;
    return el;
  };
  const named = (el: HTMLElement) =>
    el.dataset.sfx && el.dataset.sfx !== 'off' ? el.dataset.sfx : undefined;

  add('click', (e) => {
    const el = target(e);
    if (!el) return;
    const sound = named(el);
    const isToggle =
      el.matches('input[type=checkbox],[role=switch]') &&
      !(el as HTMLInputElement).type?.includes('radio');
    if (isToggle) {
      const on = (el as HTMLInputElement).checked ?? el.getAttribute('aria-checked') !== 'true';
      engine.emit('ui:toggle', { el, on, sound });
    } else engine.emit('ui:click', { el, sound });
  });

  if (o.hover !== false) {
    let last: Element | null = null;
    let lastAt = 0;
    add('pointerover', (e) => {
      if ((e as PointerEvent).pointerType && (e as PointerEvent).pointerType !== 'mouse') return;
      const el = target(e);
      if (!el || el === last) return;
      last = el;
      const now = performance.now();
      if (now - lastAt < 60) return;
      lastAt = now;
      engine.emit('ui:hover', { el, sound: named(el) });
    });
  }

  const tops = new WeakMap<object, number>();
  const acc = new WeakMap<object, number>();
  let lastScrollAt = 0;
  add(
    'scroll',
    (e) => {
      const el = e.target as Document | HTMLElement;
      const node = el instanceof Document ? (el.scrollingElement ?? el.documentElement) : el;
      const top = node.scrollTop;
      const delta = Math.abs(top - (tops.get(node) ?? top));
      tops.set(node, top);
      const sum = (acc.get(node) ?? 0) + delta;
      if (sum < scrollPx) {
        acc.set(node, sum);
        return;
      }
      acc.set(node, 0);
      const now = performance.now();
      const speed = Math.min(1, delta / 200);
      if (now - lastScrollAt < 35) return;
      lastScrollAt = now;
      engine.emit('ui:scroll', { speed });
    },
    { capture: true, passive: true },
  );

  if (o.keys !== false) {
    add('keydown', (e) => {
      const t = e.target as HTMLElement | null;
      if (
        !t?.matches?.(
          'input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable=true]',
        )
      )
        return;
      if (e.key.length === 1 || e.key === 'Backspace') engine.emit('ui:type', { key: e.key });
    });
  }

  return () => {
    for (const f of off) f();
  };
}

/**
 * GlobalContextMenu.tsx: one right-click menu for the whole page, so no place is left with the browser's.
 *
 * Context: some places already have their own menu (a Kanban card, a node, a canvas). Everywhere else
 * the right-click should still open a Blue Design menu: the same look, the same keys, in the language
 * of the app. This component listens once on the document and fills the gaps.
 * What it implements: on a contextmenu event nobody handled it builds the menu from the element under
 * the pointer (link, image, text field, selected text), then the page rows, then the rows the app adds
 * through `extra` (palette, go to, theme, language). It is drawn with FloatingMenu.
 * Gotcha: a place with its own menu calls preventDefault, and this stays out of the way. Shift + right
 * click keeps the browser menu (to inspect, spell-check or save an image). Elements marked
 * data-native-menu keep it too. A native <dialog> sits in the top layer, above any z-index, so the menu
 * is drawn inside the dialog that holds the click.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FloatingMenu } from './ContextMenu';
import {
  type ContextTarget,
  composeMenu,
  describeTarget,
  pageItems,
  targetItems,
} from './globalMenu';
import { msg, useLang } from './i18n';
import type { MenuItem } from './logic';

interface Open {
  x: number;
  y: number;
  items: MenuItem[];
  root: HTMLElement;
  opener: HTMLElement | null;
  nonce: number;
}

export interface GlobalContextMenuProps {
  /** Rows the app adds after the page rows. They may depend on what was clicked. */
  extra?: (target: ContextTarget) => MenuItem[];
  lang?: 'fr' | 'en';
}

export function GlobalContextMenu({ extra, lang: forced }: GlobalContextMenuProps) {
  const lang = useLang(forced);
  const [open, setOpen] = useState<Open | null>(null);

  useEffect(() => {
    let nonce = 0;
    const on = (e: MouseEvent) => {
      if (e.defaultPrevented) return; // a more specific menu already took it
      if (e.shiftKey && e.button === 2) return; // the browser menu, on purpose
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('[data-native-menu]')) return;
      e.preventDefault();
      if (el?.closest('[role="menu"]')) return; // a right-click on a menu opens nothing
      const target = describeTarget(el, window.getSelection()?.toString() ?? '');
      const items = composeMenu([
        targetItems(target, lang),
        pageItems(lang),
        extra?.(target) ?? [],
      ]);
      setOpen({
        x: e.clientX,
        y: e.clientY,
        items,
        root: (el?.closest('dialog[open]') as HTMLElement | null) ?? document.body,
        opener: document.activeElement as HTMLElement | null,
        nonce: ++nonce,
      });
    };
    const close = () => setOpen(null);
    document.addEventListener('contextmenu', on);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('contextmenu', on);
      window.removeEventListener('scroll', close, true);
    };
  }, [extra, lang]);

  if (!open) return null;
  return createPortal(
    <FloatingMenu
      key={open.nonce}
      open
      x={open.x}
      y={open.y}
      items={open.items}
      opener={open.opener}
      title={msg('Commands.Global.Label', lang)}
      onClose={() => setOpen(null)}
    />,
    open.root,
  );
}

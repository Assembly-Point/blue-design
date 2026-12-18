/**
 * AppContextMenu.tsx: one right-click menu for the whole app, in Card Studio's style
 *
 * Context: Blue Design promises right-click menus everywhere. Components that have their own
 * actions (the builder canvas, node graph, Kanban cards) open their own menu; this module covers
 * everything else, the way Card Studio's AppContextMenu does: mount it once near the app root.
 * What it implements: a window "contextmenu" listener picks, in order: a menu a component already
 * opened (left alone), a text field (Edit commands), an object marked data-ctx="kind" (the rows
 * the app registered for that kind in `marks`), then link, image and page commands. Rows are
 * grouped under small titles and drawn by FloatingMenu, so it clamps to the screen and restores
 * focus.
 * Gotcha: inside a modal <dialog> the menu is drawn in that dialog (the top layer hides anything else).
 * Shift + right-click and anything inside data-native-menu keep the browser's own menu,
 * so people can still reach "Inspect" and spell-check suggestions. Touch has no long-press here,
 * because it fights text selection: phones use the sheet and three-dot menus.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { type AppMenuActions, appMenu } from './appMenu';
import { FloatingMenu } from './ContextMenu';
import { actionsFor, type ContextMark, classify } from './domActions';
import { msg, useLang } from './i18n';
import type { MenuItem } from './logic';

export type { ContextMark } from './domActions';

export interface AppContextMenuProps {
  /** Rows for objects that carry data-ctx="kind". The kind is the key. */
  marks?: Record<string, (mark: ContextMark) => MenuItem[]>;
  lang?: 'fr' | 'en';
}

interface Open {
  x: number;
  y: number;
  items: MenuItem[];
  title: string;
  opener: HTMLElement | null;
  /** The open modal dialog that holds the click, if any. */
  root: HTMLElement | null;
}

/** True when this right-click should keep the browser's own menu. */
function wantsNative(event: MouseEvent, node: Node): boolean {
  if (event.shiftKey) return true;
  const el = node instanceof Element ? node : node.parentElement;
  return !!el?.closest('[data-native-menu]');
}

export function AppContextMenu({ marks, lang: forced }: AppContextMenuProps) {
  const lang = useLang(forced);
  const [menu, setMenu] = useState<Open | null>(null);
  const live = useRef({ marks, lang });
  live.current = { marks, lang };

  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const node = event.target;
      if (!(node instanceof Node)) return;
      const el = node instanceof Element ? node : node.parentElement;
      // A menu of ours: keep the browser's out of it, and do not stack another on top.
      if (el?.closest('[data-app-menu]')) {
        event.preventDefault();
        return;
      }
      if (wantsNative(event, node)) return;
      try {
        const target = classify(node);
        const { marks: byKind, lang: l } = live.current;
        const opener =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        let items: MenuItem[] = [];
        let title = msg('Commands.AppMenu.Menu.Label', l);
        if (target.type === 'mark') {
          items = byKind?.[target.mark.kind]?.(target.mark) ?? [];
          if (target.mark.label) title = target.mark.label;
          // An unknown kind falls back to the page menu instead of a dead right-click.
          if (items.length === 0) {
            const actions: AppMenuActions = actionsFor(null);
            items = appMenu({ kind: 'page', hasSelection: false }, actions, l);
          }
        } else {
          items = appMenu(target.hit, actionsFor(target.field), l);
        }
        event.preventDefault();
        const root = el?.closest<HTMLElement>('dialog[open]') ?? null;
        setMenu({ x: event.clientX, y: event.clientY, items, title, opener, root });
      } catch {
        // If building the menu fails, the browser's own menu is better than none.
      }
    };
    window.addEventListener('contextmenu', onContextMenu);
    return () => window.removeEventListener('contextmenu', onContextMenu);
  }, []);

  const floating = (
    <FloatingMenu
      open={menu !== null}
      x={menu?.x ?? 0}
      y={menu?.y ?? 0}
      items={menu?.items ?? []}
      title={menu?.title}
      opener={menu?.opener}
      onClose={() => setMenu(null)}
    />
  );
  // A modal <dialog> sits in the top layer, above any z-index and with the page inert behind it, so a
  // menu drawn beside it would be hidden and unclickable: draw it inside the dialog instead.
  return menu?.root ? createPortal(floating, menu.root) : floating;
}

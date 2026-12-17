/**
 * ContextMenu.tsx: the right-click menu for a node on the canvas or in the layer tree.
 *
 * Where it lives: apps/builder/src, opened by Canvas and Layers through the onContextMenu callback
 * and rendered once by App.tsx.
 * Problem: the common edits (duplicate, copy, move up or down, lock, hide, delete) should be one
 * click away, where the pointer already is, instead of hunting through the toolbar.
 * What it does: shows the MenuState (which node, where on screen) at the cursor, runs the matching
 * store action from store.ts, and closes on outside click, Escape or after an action.
 * Gotcha: the menu stores a node id, not a node. If the node is gone by the time an item runs,
 * the action is a no-op, so the menu never edits a stale copy.
 */
import {
  ArrowDown,
  ArrowUp,
  ClipboardPaste,
  Copy,
  CopyPlus,
  CornerLeftUp,
  EyeOff,
  Group,
  Lock,
  Trash2,
} from 'lucide-react';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from './catalog';
import { findNode, locate } from './model';
import { useBuilder } from './store';

interface Item {
  label: string;
  icon: ReactNode;
  hint?: string;
  run: () => void;
  disabled?: boolean;
}

export interface MenuState {
  id: string | null;
  x: number;
  y: number;
}

export function ContextMenu({ menu, onClose }: { menu: MenuState; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ x: menu.x, y: menu.y });
  const st = useBuilder.getState();
  const t = useT();

  useLayoutEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setAt({
      x: Math.min(menu.x, window.innerWidth - r.width - 8),
      y: Math.min(menu.y, window.innerHeight - r.height - 8),
    });
  }, [menu.x, menu.y]);

  useEffect(() => {
    const close = () => onClose();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', key);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', key);
      window.removeEventListener('blur', close);
    };
  }, [onClose]);

  const id = menu.id;
  const loc = id ? locate(st.project.root, id) : undefined;
  const node = id ? findNode(st.project.root, id) : undefined;
  const items: Item[] = [];
  if (id && node && loc) {
    items.push(
      {
        label: t('Builder.Menu.Duplicate.Action'),
        icon: <CopyPlus size={14} />,
        hint: 'Ctrl+D',
        run: () => st.duplicate(id),
      },
      {
        label: t('Builder.Menu.Copy.Action'),
        icon: <Copy size={14} />,
        hint: 'Ctrl+C',
        run: () => st.copy(id),
      },
      {
        label: t('Builder.Menu.Paste.Action'),
        icon: <ClipboardPaste size={14} />,
        hint: 'Ctrl+V',
        run: () => st.paste(),
        disabled: !st.clipboard,
      },
      {
        label: t('Builder.Menu.BringForward.Action'),
        icon: <ArrowDown size={14} />,
        run: () => st.shift(id, 1),
      },
      {
        label: t('Builder.Menu.SendBackward.Action'),
        icon: <ArrowUp size={14} />,
        run: () => st.shift(id, -1),
      },
      {
        label: t('Builder.Menu.WrapInStack.Action'),
        icon: <Group size={14} />,
        run: () => st.wrapInStack(id),
      },
      {
        label: t('Builder.Menu.SelectParent.Action'),
        icon: <CornerLeftUp size={14} />,
        run: () => st.select(loc.parent?.id ?? null),
        disabled: !loc.parent,
      },
      {
        label: node.locked ? t('Builder.Menu.Unlock.Action') : t('Builder.Menu.Lock.Action'),
        icon: <Lock size={14} />,
        run: () => st.patchNode(id, { locked: !node.locked }),
      },
      {
        label: t('Builder.Menu.Hide.Action'),
        icon: <EyeOff size={14} />,
        run: () => st.patchNode(id, { hidden: true }),
      },
      {
        label: t('Builder.Menu.Delete.Action'),
        icon: <Trash2 size={14} />,
        hint: 'Del',
        run: () => st.remove(id),
      },
    );
  } else {
    items.push({
      label: t('Builder.Menu.Paste.Action'),
      icon: <ClipboardPaste size={14} />,
      hint: 'Ctrl+V',
      run: () => st.paste(),
      disabled: !st.clipboard,
    });
  }

  return (
    <div
      ref={ref}
      className="ab-menu"
      role="menu"
      style={{ left: at.x, top: at.y }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {items.map((it) => (
        <button
          key={it.label}
          type="button"
          role="menuitem"
          disabled={it.disabled}
          onClick={() => {
            it.run();
            onClose();
          }}
        >
          {it.icon}
          <span>{it.label}</span>
          {it.hint && <kbd>{it.hint}</kbd>}
        </button>
      ))}
    </div>
  );
}

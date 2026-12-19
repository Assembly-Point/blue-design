import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  MoveDown,
  MoveUp,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { type ReactNode, type Ref, useEffect, useId, useRef, useState } from 'react';
import { cn } from './cn';
import {
  activeLeafId,
  clampWidth,
  moveBefore,
  ordered,
  PANEL_LIMITS,
  type SidePanelNode,
  trailIds,
  usePanelState,
} from './sidePanelState';

export type { SidePanelNode } from './sidePanelState';

export interface SidePanelLabels {
  collapse: string;
  expand: string;
  resize: string;
  customize: string;
  done: string;
  reset: string;
  hide: string;
  show: string;
  up: string;
  down: string;
}

const EN: SidePanelLabels = {
  collapse: 'Collapse the panel',
  expand: 'Expand the panel',
  resize: 'Resize the panel',
  customize: 'Hide and reorder',
  done: 'Done',
  reset: 'Reset the panel',
  hide: 'Hide',
  show: 'Show',
  up: 'Move up',
  down: 'Move down',
};

/** What a link renderer receives: the row classes, the label and icon, and whether this is the current page. */
export interface SidePanelLinkProps {
  className: string;
  children: ReactNode;
  active: boolean;
  'aria-current': 'page' | undefined;
}

export interface SidePanelProps {
  /** Saved under this id: width, collapsed, hidden and reordered items. */
  id: string;
  /**
   * Items and sections. A node with `children` is a collapsible section (or, with `heading`, a small caps
   * caption over its items). Keep it to two levels: the calm layout opens only the section of the current page.
   */
  nodes: SidePanelNode[];
  /** The current path. It highlights its page and opens its section; every other section starts folded. */
  current?: string;
  /** Draws a leaf. Use it to plug a router link; default is a plain anchor. */
  renderLink?: (node: SidePanelNode, p: SidePanelLinkProps) => ReactNode;
  /** Pinned above the list. Receives `rail` (true when collapsed to icons). */
  header?: (rail: boolean) => ReactNode;
  /** Pinned below the list, so it is always in view. */
  footer?: (rail: boolean) => ReactNode;
  labels?: Partial<SidePanelLabels>;
  ariaLabel?: string;
  navId?: string;
  navRef?: Ref<HTMLElement>;
  /** Extra classes for the phone drawer (position, slide); desktop sizing is built in. */
  className?: string;
}

const useWide = () => {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
};

const rowBase =
  'flex min-w-0 items-center gap-2.5 rounded-blue-design-sm px-2.5 py-1.5 text-sm no-underline transition-colors';
const rowIdle = 'text-fg hover:bg-fg/10 [&>svg]:text-mute active:bg-fg/20';
/** Current page: tinted row, a thin accent bar on its left edge (colour only, no size change). */
const rowOn =
  'bg-acc/15 font-medium text-acc before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-acc [&>svg]:text-acc';
const tool =
  'inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-blue-design-sm border-0 bg-transparent p-0 text-mute transition-colors hover:bg-fg/10 hover:text-fg disabled:cursor-not-allowed disabled:opacity-(--ap-disabled-opacity) disabled:hover:bg-transparent active:bg-fg/20 disabled:active:bg-transparent';

/**
 * Resizable, collapsible side panel in a calm layout: a pinned header, a scrolling list and a pinned footer.
 * Only the section that holds the current page is open; headings are small caps captions. Customize mode hides
 * items and reorders them (drag, or the arrow buttons); width, collapse and those choices are remembered per `id`.
 */
export function SidePanel({
  id,
  nodes,
  current,
  renderLink,
  header,
  footer,
  labels,
  ariaLabel,
  navId,
  navRef,
  className,
}: SidePanelProps) {
  const L = { ...EN, ...labels };
  const { state, patch, reset } = usePanelState(id);
  const [editing, setEditing] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  /** The section the person opened by hand: a section id, null for all shut, undefined to follow the page. */
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const uid = useId();
  const wide = useWide();
  const rail = state.collapsed && wide;
  const drag = useRef(false);
  const width = rail ? PANEL_LIMITS.rail : state.width;

  const activeId = activeLeafId(nodes, current);
  const pageTrail = trailIds(nodes, activeId);
  const open = new Set(
    picked === undefined ? pageTrail : picked ? [...trailIds(nodes, picked), picked] : [],
  );

  // A new page starts a fresh accordion: only its own section is open.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the page change is the trigger
  useEffect(() => setPicked(undefined), [current]);

  // The current page can sit below the fold of a long menu: bring its row into view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page or the open section changes
  useEffect(() => {
    if (!navId) return;
    document
      .getElementById(navId)
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [current, picked, navId]);

  const setOrder = (parent: string, ids: string[]) =>
    patch((s) => ({ order: { ...s.order, [parent]: ids } }));
  const toggleHidden = (nid: string) =>
    patch((s) => ({
      hidden: s.hidden.includes(nid) ? s.hidden.filter((x) => x !== nid) : [...s.hidden, nid],
    }));

  const leaf = (n: SidePanelNode) => {
    const active = n.id === activeId;
    const cls = cn(rowBase, 'relative', active ? rowOn : rowIdle);
    const inner = (
      <>
        {n.icon}
        {/* flex-1: the label's width comes from the row, never from measuring its own text, so a stale measure cannot collapse it. */}
        {!rail && <span className="min-w-0 flex-1 truncate">{n.label}</span>}
      </>
    );
    const ariaCurrent = active ? ('page' as const) : undefined;
    if (renderLink) {
      return renderLink(n, {
        className: cls,
        children: inner,
        active,
        'aria-current': ariaCurrent,
      });
    }
    return (
      <a
        href={n.href}
        className={cls}
        aria-current={ariaCurrent}
        title={rail ? n.label : undefined}
      >
        {inner}
      </a>
    );
  };

  const controls = (n: SidePanelNode, siblings: SidePanelNode[], parent: string) => {
    const i = siblings.findIndex((s) => s.id === n.id);
    const ids = siblings.map((s) => s.id);
    const hidden = state.hidden.includes(n.id);
    return (
      <span className="flex shrink-0 items-center">
        <button
          type="button"
          className={tool}
          aria-label={`${L.up}: ${n.label}`}
          disabled={i <= 0}
          onClick={() => setOrder(parent, moveBefore(ids, n.id, ids[i - 1] ?? null))}
        >
          <MoveUp className="size-3" aria-hidden />
        </button>
        <button
          type="button"
          className={tool}
          aria-label={`${L.down}: ${n.label}`}
          disabled={i >= ids.length - 1}
          onClick={() => setOrder(parent, moveBefore(ids, n.id, ids[i + 2] ?? null))}
        >
          <MoveDown className="size-3" aria-hidden />
        </button>
        {!n.heading && (
          <button
            type="button"
            className={tool}
            aria-label={`${hidden ? L.show : L.hide}: ${n.label}`}
            aria-pressed={hidden}
            onClick={() => toggleHidden(n.id)}
          >
            {hidden ? (
              <EyeOff className="size-3" aria-hidden />
            ) : (
              <Eye className="size-3" aria-hidden />
            )}
          </button>
        )}
      </span>
    );
  };

  const heading = (n: SidePanelNode) =>
    rail ? (
      <hr className="mx-2 my-2 border-0 border-t border-line" aria-hidden />
    ) : (
      <div
        id={`${uid}-${n.id}`}
        className="px-2.5 pt-5 pb-1.5 text-[0.68rem] font-semibold tracking-[0.12em] text-mute"
      >
        {n.label}
      </div>
    );

  const section = (n: SidePanelNode, isOpen: boolean) => {
    const holdsPage = pageTrail.includes(n.id);
    return (
      <button
        type="button"
        aria-expanded={isOpen}
        title={rail ? n.label : undefined}
        className={cn(
          rowBase,
          holdsPage && (rail || !isOpen) ? 'text-acc [&>svg]:text-acc' : rowIdle,
          'w-full cursor-pointer border-0 bg-transparent text-left font-inherit',
          holdsPage && !rail && 'font-medium',
          rail && holdsPage && 'bg-acc/15',
        )}
        onClick={() => {
          if (rail) {
            patch({ collapsed: false });
            setPicked(n.id);
          } else setPicked(isOpen ? null : n.id);
        }}
      >
        {n.icon}
        {!rail && (
          <>
            <span className="min-w-0 flex-1 truncate">{n.label}</span>
            {isOpen ? (
              <ChevronDown className="size-4 shrink-0 text-mute" aria-hidden />
            ) : (
              <ChevronRight className="size-4 shrink-0 text-mute" aria-hidden />
            )}
          </>
        )}
      </button>
    );
  };

  const list = (items: SidePanelNode[], parent: string): ReactNode => {
    const siblings = ordered(items, state.order[parent]);
    const visible = (n: SidePanelNode): boolean =>
      editing ||
      (!state.hidden.includes(n.id) && (!n.children || n.children.some((c) => visible(c))));
    return siblings.filter(visible).map((n) => {
      const isHidden = state.hidden.includes(n.id);
      const isOpen = open.has(n.id);
      const dnd = editing
        ? {
            draggable: true,
            onDragStart: (e: React.DragEvent) => {
              e.dataTransfer.effectAllowed = 'move';
              setDragId(n.id);
            },
            onDragEnd: () => setDragId(null),
            onDragOver: (e: React.DragEvent) => {
              if (dragId && dragId !== n.id && siblings.some((s) => s.id === dragId)) {
                e.preventDefault();
              }
            },
            onDrop: (e: React.DragEvent) => {
              e.preventDefault();
              if (dragId) {
                setOrder(
                  parent,
                  moveBefore(
                    siblings.map((s) => s.id),
                    dragId,
                    n.id,
                  ),
                );
              }
              setDragId(null);
            },
          }
        : {};
      const kids = n.children ? list(n.children, n.id) : null;
      // A heading names the group of items under it for screen readers.
      const wrap = n.heading
        ? { role: 'group', 'aria-labelledby': rail ? undefined : `${uid}-${n.id}` }
        : { role: 'presentation' };
      return (
        <div key={n.id} {...wrap} {...dnd}>
          <div
            className={cn(
              'flex min-w-0 items-center gap-0.5 rounded-blue-design-sm transition-colors',
              isHidden && 'opacity-50',
              dragId === n.id && 'opacity-40',
            )}
          >
            {editing && !rail && (
              <GripVertical className="size-3.5 shrink-0 cursor-grab text-mute" aria-hidden />
            )}
            <div className="min-w-0 flex-1">
              {n.heading ? heading(n) : n.children ? section(n, isOpen) : leaf(n)}
            </div>
            {editing && !rail && controls(n, siblings, parent)}
          </div>
          {n.heading && <div className="flex flex-col gap-0.5">{kids}</div>}
          {n.children && !n.heading && isOpen && !rail && (
            <div className="mt-0.5 mb-1 ml-4 flex flex-col gap-0.5 border-l border-line pl-1.5">
              {kids}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <nav
      id={navId}
      ref={navRef}
      aria-label={ariaLabel}
      style={{ '--sp-w': `${width}px` } as React.CSSProperties}
      className={cn(
        'flex w-64 md:relative flex-col border-r border-line bg-panel md:w-(--sp-w) md:shrink-0',
        !drag.current && 'md:transition-[width]',
        className,
      )}
    >
      {header && <div className={cn('shrink-0 pt-3', rail ? 'px-2' : 'px-3')}>{header(rail)}</div>}
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden pb-2',
          rail ? 'px-2' : 'px-3',
        )}
      >
        {list(nodes, '')}
        {editing && (
          <button
            type="button"
            className={cn(rowBase, rowIdle, 'mt-2 cursor-pointer border-0 bg-transparent')}
            onClick={() => {
              reset();
              setEditing(false);
            }}
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden />
            {!rail && <span className="truncate">{L.reset}</span>}
          </button>
        )}
      </div>
      <div
        className={cn(
          'flex shrink-0 flex-col gap-2 border-t border-line py-2.5',
          rail ? 'px-2' : 'px-3',
        )}
      >
        {footer?.(rail)}
        <div
          className={cn('hidden gap-1 md:flex', rail ? 'flex-col items-center' : 'items-center')}
        >
          <button
            type="button"
            className={cn(tool, 'size-8', editing && 'bg-acc/20 text-acc')}
            aria-label={editing ? L.done : L.customize}
            aria-pressed={editing}
            title={editing ? L.done : L.customize}
            onClick={() => setEditing((e) => !e)}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={cn(tool, 'size-8')}
            aria-label={rail ? L.expand : L.collapse}
            aria-expanded={!rail}
            title={rail ? L.expand : L.collapse}
            onClick={() => patch((s) => ({ collapsed: !s.collapsed }))}
          >
            {rail ? (
              <PanelLeftOpen className="size-4" aria-hidden />
            ) : (
              <PanelLeftClose className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={L.resize}
        aria-valuemin={PANEL_LIMITS.min}
        aria-valuemax={PANEL_LIMITS.max}
        aria-valuenow={state.width}
        tabIndex={rail ? -1 : 0}
        className={cn(
          'group absolute inset-y-0 -right-1.5 z-10 hidden w-3 cursor-col-resize touch-none select-none justify-center outline-none',
          !rail && 'md:flex',
        )}
        onPointerDown={(e) => {
          drag.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const left = e.currentTarget.parentElement?.getBoundingClientRect().left ?? 0;
          patch({ width: clampWidth(e.clientX - left) });
        }}
        onPointerUp={(e) => {
          drag.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onDoubleClick={() => patch({ width: PANEL_LIMITS.default })}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 48 : 12;
          if (e.key === 'ArrowLeft') patch((s) => ({ width: clampWidth(s.width - step) }));
          else if (e.key === 'ArrowRight') patch((s) => ({ width: clampWidth(s.width + step) }));
          else if (e.key === 'Home') patch({ width: PANEL_LIMITS.min });
          else if (e.key === 'End') patch({ width: PANEL_LIMITS.max });
          else return;
          e.preventDefault();
        }}
      >
        <span className="h-full w-0.5 bg-transparent transition-colors group-hover:bg-acc group-focus-visible:bg-acc group-active:bg-acc" />
      </div>
    </nav>
  );
}

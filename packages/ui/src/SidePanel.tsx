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
import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react';
import { cn } from './cn';
import {
  clampWidth,
  moveBefore,
  ordered,
  PANEL_LIMITS,
  type SidePanelNode,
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

export interface SidePanelProps {
  /** Saved under this id: width, collapsed, folded sections, hidden and reordered items. */
  id: string;
  /** Items and sections. A node with `children` is a collapsible section, nested as deep as needed. */
  nodes: SidePanelNode[];
  /** Draws a leaf. Use it to plug a router link; default is a plain anchor. */
  renderLink?: (node: SidePanelNode, p: { className: string; children: ReactNode }) => ReactNode;
  /** Above and below the list. They receive `rail` (true when collapsed to icons). */
  header?: (rail: boolean) => ReactNode;
  footer?: (rail: boolean) => ReactNode;
  labels?: Partial<SidePanelLabels>;
  ariaLabel?: string;
  navId?: string;
  navRef?: Ref<HTMLElement>;
  /** Extra classes for the phone drawer (position, slide); desktop sizing is built in. */
  className?: string;
  /** Sections start folded until the person opens them. Default: they start open. */
  defaultClosed?: boolean;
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

const row =
  'flex min-w-0 items-center gap-2.5 rounded-blue-design-sm px-2.5 py-2 text-fg no-underline transition-colors hover:bg-fg/10 data-[status=active]:bg-acc/20 data-[status=active]:text-acc';
/** The link inside a shared row: the row carries hover and the current page highlight, so the chevron sits inside it. */
const rowBare =
  'flex min-w-0 items-center gap-2.5 rounded-blue-design-sm px-2.5 py-2 text-fg no-underline data-[status=active]:text-acc';
const sharedRow =
  'flex min-w-0 items-center gap-0.5 rounded-blue-design-sm pr-1 transition-colors hover:bg-fg/10 has-[[data-status=active]]:bg-acc/20 has-[[data-status=active]]:text-acc';
const tool =
  'inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-blue-design-sm border-0 bg-transparent p-0 text-mute transition-colors hover:bg-fg/10 hover:text-fg disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent';

/**
 * Resizable, collapsible side panel with nested collapsible sections.
 * Customize mode hides items and reorders them (drag, or the arrow buttons); everything is remembered per `id`.
 */
export function SidePanel({
  id,
  nodes,
  renderLink,
  header,
  footer,
  labels,
  ariaLabel,
  navId,
  navRef,
  className,
  defaultClosed = false,
}: SidePanelProps) {
  const L = { ...EN, ...labels };
  const { state, patch, reset } = usePanelState(id);
  const [editing, setEditing] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const wide = useWide();
  const rail = state.collapsed && wide;
  const drag = useRef(false);
  const width = rail ? PANEL_LIMITS.rail : state.width;

  const setOrder = (parent: string, ids: string[]) =>
    patch((s) => ({ order: { ...s.order, [parent]: ids } }));
  const toggle = (list: 'closed' | 'opened' | 'hidden', nid: string) =>
    patch((s) => ({
      [list]: s[list].includes(nid) ? s[list].filter((x) => x !== nid) : [...s[list], nid],
    }));
  const isOpen = (nid: string) =>
    defaultClosed ? state.opened.includes(nid) : !state.closed.includes(nid);
  const toggleSection = (nid: string) => toggle(defaultClosed ? 'opened' : 'closed', nid);

  const leaf = (n: SidePanelNode, extra = '', bare = false) => {
    const cls = cn(bare ? rowBare : row, extra);
    const inner = (
      <>
        {n.icon}
        {/* flex-1: the label's width comes from the row, never from measuring its own text, so a stale measure cannot collapse it. */}
        {!rail && <span className="min-w-0 flex-1 truncate">{n.label}</span>}
      </>
    );
    if (renderLink) return renderLink(n, { className: cls, children: inner });
    return (
      <a href={n.href} className={cls} title={rail ? n.label : undefined}>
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
        <button
          type="button"
          className={tool}
          aria-label={`${hidden ? L.show : L.hide}: ${n.label}`}
          aria-pressed={hidden}
          onClick={() => toggle('hidden', n.id)}
        >
          {hidden ? (
            <EyeOff className="size-3" aria-hidden />
          ) : (
            <Eye className="size-3" aria-hidden />
          )}
        </button>
      </span>
    );
  };

  const list = (items: SidePanelNode[], parent: string, depth: number): ReactNode => {
    const siblings = ordered(items, state.order[parent]);
    const shown = editing ? siblings : siblings.filter((n) => !state.hidden.includes(n.id));
    return shown.map((n) => {
      const isHidden = state.hidden.includes(n.id);
      const section = !!n.children;
      const open = isOpen(n.id);
      const wrap = cn(
        'flex min-w-0 items-center gap-0.5 rounded-blue-design-sm transition-colors',
        isHidden && 'opacity-50',
        dragId === n.id && 'opacity-40',
      );
      // Drag handles and the eye toggle sit in the sidebar on desktop, not only in customize mode.
      const reorderable = editing || (wide && !rail);
      const dnd = reorderable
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
      return (
        <div key={n.id} role="presentation" {...dnd}>
          <div className={wrap}>
            {reorderable && (
              <GripVertical className="size-3.5 shrink-0 cursor-grab text-mute" aria-hidden />
            )}
            <div className="min-w-0 flex-1">
              {section && n.href ? (
                <div className={rail ? 'flex min-w-0 items-center gap-0.5' : sharedRow}>
                  <div
                    className="min-w-0 flex-1"
                    role="presentation"
                    onClickCapture={() => {
                      if (!open) toggleSection(n.id);
                    }}
                  >
                    {leaf(n, depth === 0 && !rail ? 'font-semibold' : '', !rail)}
                  </div>
                  {!rail && (
                    <button
                      type="button"
                      className={cn(tool, 'size-7')}
                      aria-expanded={open}
                      aria-label={n.label}
                      onClick={() => toggleSection(n.id)}
                    >
                      {open ? (
                        <ChevronDown className="size-4" aria-hidden />
                      ) : (
                        <ChevronRight className="size-4" aria-hidden />
                      )}
                    </button>
                  )}
                </div>
              ) : section ? (
                <button
                  type="button"
                  aria-expanded={open}
                  title={rail ? n.label : undefined}
                  className={cn(
                    row,
                    'w-full cursor-pointer border-0 bg-transparent text-left font-inherit',
                    depth === 0 && !rail && 'font-semibold',
                  )}
                  onClick={() => {
                    if (rail) {
                      patch({ collapsed: false });
                      if (!open) toggleSection(n.id);
                    } else toggleSection(n.id);
                  }}
                >
                  {n.icon}
                  {!rail && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{n.label}</span>
                      {open ? (
                        <ChevronDown className="size-4 shrink-0 text-mute" aria-hidden />
                      ) : (
                        <ChevronRight className="size-4 shrink-0 text-mute" aria-hidden />
                      )}
                    </>
                  )}
                </button>
              ) : (
                leaf(n)
              )}
            </div>
            {editing && !rail && controls(n, siblings, parent)}
            {!editing && wide && !rail && (
              <button
                type="button"
                className={tool}
                aria-label={`${L.hide}: ${n.label}`}
                title={L.hide}
                onClick={() => toggle('hidden', n.id)}
              >
                <Eye className="size-3" aria-hidden />
              </button>
            )}
          </div>
          {section && open && !rail && (
            <div className="ml-2.5 border-l border-line pl-1">
              {list(n.children ?? [], n.id, depth + 1)}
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
        'flex w-64 md:relative flex-col gap-0.5 border-r border-line bg-panel md:w-(--sp-w) md:shrink-0',
        !drag.current && 'md:transition-[width]',
        className,
      )}
    >
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden',
          rail ? 'p-2' : 'p-3',
        )}
      >
        {header?.(rail)}
        {list(nodes, '', 0)}
        {editing && (
          <button
            type="button"
            className={cn(row, 'mt-2 cursor-pointer border-0 bg-transparent text-mute')}
            onClick={() => {
              reset();
              setEditing(false);
            }}
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden />
            {!rail && <span className="truncate">{L.reset}</span>}
          </button>
        )}
        <div className="mt-auto flex flex-col gap-0.5 pt-3">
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

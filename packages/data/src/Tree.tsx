/**
 * Tree.tsx: an outline tree of nested items, with drag to reorder and show/hide/lock per node.
 *
 * Context: the layers or outline panel of a Blue Design app, such as the list of parts in a scene or the
 * sections of a page. It is in @blue-design/data because it edits a list of records, like the tables.
 * What it implements: Tree renders the visible rows from tree-model.ts (with indentation, expand
 * and collapse, and a breadcrumb), supports drag and drop before, after or inside another node
 * (moveNode), and has eye and lock toggles. Hiding or locking a node also marks its children as
 * inherited, so the state shows through the whole branch.
 * Why separate the model: the tree rules (children, ancestors, visible rows, moves) are pure
 * functions in tree-model.ts, so they are tested without rendering.
 * Gotcha: the component reports the new node list through onChange and stores nothing itself.
 */

import { Breadcrumbs } from '@blue-design/ui';
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  Lock,
  LockOpen,
  Search,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useDataT } from './catalog';
import { IconButton } from './table-parts';
import {
  breadcrumb,
  type DropPosition,
  expandableIds,
  moveNode,
  type TreeNode,
  toggleAll,
  toggleFlag,
  visibleRows,
} from './tree-model';

export interface TreeProps {
  nodes: TreeNode[];
  onChange: (nodes: TreeNode[]) => void;
  selectedId?: string | null;
  /** Gets the row's click event too, so a caller can read Shift or Ctrl for multi-select. */
  onSelect?: (id: string, e?: React.MouseEvent) => void;
  /** When set, double-clicking a row's label edits it inline; the new label is passed here. */
  onRename?: (id: string, label: string) => void;
  /** When set, Delete and Ctrl+D (Cmd+D) on a focused row are reported here. F2 renames. */
  onCommand?: (command: 'delete' | 'duplicate', id: string) => void;
  /** outline: indented list, toggles on the right. layers: toggles on the left, guide lines, grip handles. */
  variant?: 'outline' | 'layers';
}

const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

export function Tree({
  nodes,
  onChange,
  selectedId = null,
  onSelect,
  onRename,
  onCommand,
  variant = 'outline',
}: TreeProps) {
  const t = useDataT();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(expandableIds(nodes)),
  );
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<{ id: string; value: string } | null>(null);
  const editDone = useRef(false);
  const [drag, setDrag] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; pos: DropPosition } | null>(null);
  const rows = useMemo(() => visibleRows(nodes, expanded, filter), [nodes, expanded, filter]);
  const allOpen = expandableIds(nodes).every((id) => expanded.has(id));
  const layers = variant === 'layers';

  const toggleOpen = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  /** Ends an inline rename once (Enter, Escape or blur), saving the label only when it changed. */
  const finishRename = (save: boolean, current: string) => {
    if (editDone.current || !editing) return;
    editDone.current = true;
    const { id, value } = editing;
    setEditing(null);
    const next = value.trim();
    if (save && onRename && next && next !== current) onRename(id, next);
  };

  const onKey = (e: React.KeyboardEvent, index: number) => {
    const row = rows[index];
    if (!row) return;
    const focusAt = (i: number) => {
      const target = rows[i];
      if (target) {
        onSelect?.(target.node.id);
        (
          e.currentTarget.parentElement?.querySelectorAll('[role=treeitem]')[i] as
            | HTMLElement
            | undefined
        )?.focus();
      }
    };
    const locked = row.node.locked || row.inheritedLocked;
    if (e.key === 'F2' && onRename) {
      e.preventDefault();
      editDone.current = false;
      setEditing({ id: row.node.id, value: row.node.label });
      return;
    }
    if (onCommand && !locked) {
      const duplicate = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd';
      if (duplicate || e.key === 'Delete') {
        e.preventDefault();
        onCommand(duplicate ? 'duplicate' : 'delete', row.node.id);
        return;
      }
    }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const sib = rows[index + (e.key === 'ArrowUp' ? -1 : 1)];
      if (sib)
        onChange(
          moveNode(nodes, row.node.id, sib.node.id, e.key === 'ArrowUp' ? 'before' : 'after'),
        );
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusAt(index + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'ArrowRight' && row.hasChildren && !row.open) toggleOpen(row.node.id);
    else if (e.key === 'ArrowLeft' && row.open) toggleOpen(row.node.id);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(row.node.id);
    }
  };

  const toggles = (r: (typeof rows)[number]) => (
    <span className="flex items-center gap-0.5">
      <IconButton
        icon={
          r.node.hidden || r.inheritedHidden ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )
        }
        label={t(r.node.hidden ? 'Data.Tree.Show.Label' : 'Data.Tree.Hide.Label', {
          name: r.node.label,
        })}
        pressed={!!r.node.hidden}
        disabled={r.inheritedHidden}
        onClick={() => onChange(toggleFlag(nodes, r.node.id, 'hidden'))}
      />
      <IconButton
        icon={
          r.node.locked || r.inheritedLocked ? (
            <Lock className="size-4" />
          ) : (
            <LockOpen className="size-4" />
          )
        }
        label={t(r.node.locked ? 'Data.Tree.Unlock.Label' : 'Data.Tree.Lock.Label', {
          name: r.node.label,
        })}
        pressed={!!r.node.locked}
        disabled={r.inheritedLocked}
        onClick={() => onChange(toggleFlag(nodes, r.node.id, 'locked'))}
      />
    </span>
  );

  return (
    <div className="text-fg">
      <div className="flex items-center gap-2 pb-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-blue-design-sm border border-line bg-bg px-2.5 focus-within:border-acc">
          <Search className="size-4 shrink-0 text-mute" aria-hidden />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t('Data.Tree.Filter.Placeholder')}
            aria-label={t('Data.Tree.Filter.Label')}
            className="w-full bg-transparent py-1.5 text-sm outline-none"
          />
        </label>
        <IconButton
          icon={
            allOpen ? <ChevronsDownUp className="size-4" /> : <ChevronsUpDown className="size-4" />
          }
          label={t(allOpen ? 'Data.Tree.CollapseAll.Action' : 'Data.Tree.ExpandAll.Action')}
          onClick={() => setExpanded(toggleAll(nodes, expanded))}
        />
      </div>
      <div className="min-h-6 pb-2">
        {selectedId ? (
          <Breadcrumbs
            label={t('Data.Tree.Breadcrumb.Label')}
            items={breadcrumb(nodes, selectedId).map((n) => ({
              id: n.id,
              label: n.label,
              onSelect: () => onSelect?.(n.id),
            }))}
          />
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-mute">
            <Layers className="size-3" aria-hidden /> Nothing selected
          </span>
        )}
      </div>
      <div
        role="tree"
        aria-label={t('Data.Tree.Hierarchy.Label')}
        className="rounded-blue-design border border-line bg-bg p-1"
      >
        {rows.map((r, i) => {
          const id = r.node.id;
          const selected = id === selectedId;
          const dim = r.node.hidden || r.inheritedHidden;
          return (
            <div
              key={id}
              role="treeitem"
              data-tree-id={id}
              aria-level={r.depth + 1}
              aria-selected={selected}
              aria-expanded={r.hasChildren ? r.open : undefined}
              tabIndex={selected || (!selectedId && i === 0) ? 0 : -1}
              draggable={!r.node.locked && !r.inheritedLocked && editing?.id !== id}
              onKeyDown={(e) => onKey(e, i)}
              onClick={(e) => onSelect?.(id, e)}
              onDoubleClick={(e) => {
                // Only the label renames: double-clicking an eye, lock or chevron does not.
                if (!onRename || !(e.target as HTMLElement).closest('[data-rename-label]')) return;
                e.stopPropagation();
                editDone.current = false;
                setEditing({ id, value: r.node.label });
              }}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', id);
                setDrag(id);
              }}
              onDragEnd={() => {
                setDrag(null);
                setDrop(null);
              }}
              onDragOver={(e) => {
                if (!drag || drag === id) return;
                e.preventDefault();
                const box = e.currentTarget.getBoundingClientRect();
                const y = (e.clientY - box.top) / box.height;
                setDrop({ id, pos: y < 0.25 ? 'before' : y > 0.75 ? 'after' : 'inside' });
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag && drop) onChange(moveNode(nodes, drag, drop.id, drop.pos));
                setDrag(null);
                setDrop(null);
              }}
              style={{ paddingLeft: 4 + r.depth * 16 }}
              className={cx(
                'relative flex items-center gap-1 rounded-blue-design-sm py-0.5 pr-1 text-sm transition-colors',
                'focus-visible:outline-2 focus-visible:outline-acc',
                selected ? 'bg-acc/15 text-acc' : 'hover:bg-fg/5 active:bg-fg/10',
                dim && 'opacity-50',
                layers && r.depth > 0 && 'border-l border-line',
                drop?.id === id && drop.pos === 'inside' && 'ring-2 ring-acc',
                drop?.id === id && drop.pos === 'before' && 'border-t-2 border-t-acc',
                drop?.id === id && drop.pos === 'after' && 'border-b-2 border-b-acc',
              )}
            >
              {layers && toggles(r)}
              {r.hasChildren ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={r.open ? `Collapse ${r.node.label}` : `Expand ${r.node.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleOpen(id);
                  }}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-blue-design-sm border-0 bg-transparent text-inherit hover:text-acc hover:bg-ap-hover active:bg-ap-press"
                >
                  {r.open ? (
                    <ChevronDown className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </button>
              ) : (
                <span className="size-6" aria-hidden />
              )}
              {layers && (
                <GripVertical className="size-4 shrink-0 cursor-grab text-mute" aria-hidden />
              )}
              {editing?.id === id ? (
                <input
                  // biome-ignore lint/a11y/noAutofocus: the field opens because the person asked to rename this row
                  autoFocus
                  aria-label={r.node.label}
                  value={editing.value}
                  onChange={(e) => setEditing({ id, value: e.target.value })}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter') finishRename(true, r.node.label);
                    else if (e.key === 'Escape') finishRename(false, r.node.label);
                  }}
                  onBlur={() => finishRename(true, r.node.label)}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none border-b border-acc"
                />
              ) : (
                <span data-rename-label className="flex min-w-0 flex-1 items-center gap-1.5">
                  {r.node.icon && (
                    <span className="inline-flex shrink-0 text-mute" aria-hidden>
                      {r.node.icon}
                    </span>
                  )}
                  <span className="truncate">{r.node.label}</span>
                  {r.node.detail && (
                    <span className="truncate text-xs text-mute">{r.node.detail}</span>
                  )}
                </span>
              )}
              {!layers && toggles(r)}
            </div>
          );
        })}
        {rows.length === 0 && (
          <p className="p-4 text-center text-sm text-mute">{t('Data.Tree.Empty')}</p>
        )}
      </div>
    </div>
  );
}

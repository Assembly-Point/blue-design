/**
 * Kanban.tsx: a board of cards in columns, for tracking work through stages.
 *
 * Context: @blue-design/data shows the same records in several shapes. This is the board view: each card
 * sits in one column (for example To do, Doing, Done) and moves when the user drags it, uses the
 * arrow keys, or picks a move from its right-click menu. The card list is the same BoardItem list
 * the calendar uses.
 * What it implements: Kanban renders the columns with their cards in the order of the array
 * (cardsByColumn) and reports every move as a new item list through onChange. Two layouts exist:
 * lanes (side-by-side columns with drag and drop, for desktop) and tabs (one column at a time,
 * for phones). Moving a card is pure logic in board-model.ts (moveCard, moveByKey). A focused card
 * moves with the arrow keys and keeps focus; right-click (or long press) opens the shared
 * ContextMenu with move-to-column, move-to-top and delete. Delete asks first in a Dialog. M opens a
 * column picker for the focused card. Every move and delete is one step of Undo, and a polite live
 * region reads each change out.
 * Gotcha: the component never edits its own data. The app must store the new list it receives,
 * or the board will snap back to the old order.
 */
import { FloatingMenu, type MenuItem, useContextMenu } from '@blue-design/commands';
import { Button, Dialog, SplitPane } from '@blue-design/ui';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpToLine,
  Columns3,
  EllipsisVertical,
  ExternalLink,
  GripVertical,
  type LucideIcon,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  type BoardItem,
  cardsByColumn,
  type MoveKey,
  moveByKey,
  moveCard,
  moveMany,
  nearestLane,
  removeMany,
  selectionAfterClick,
} from './board-model';
import { useDataT } from './catalog';
import { CardDetail } from './KanbanDetail';
import { IconButton } from './table-parts';

export interface KanbanColumn {
  id: string;
  title: string;
  /** Shown in the phone lane tab strip. Defaults to Columns3. */
  icon?: LucideIcon;
}

export interface KanbanProps {
  items: BoardItem[];
  columns: KanbanColumn[];
  onChange: (items: BoardItem[]) => void;
  /** Enter on a focused card, or "Ouvrir" in its menu. Without it the card has no open action. */
  onOpen?: (id: string) => void;
  /** lanes: side-by-side columns with drag and drop. tabs: one column at a time, built for a phone. */
  variant?: 'lanes' | 'tabs';
  /** Extra content under a card's title (owner, tags, a short body). The app decides what a card carries. */
  renderMeta?: (item: BoardItem) => ReactNode;
}

type CardMenu = ReturnType<typeof useContextMenu>['props'];

const toneBar = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');
const MOVE_KEYS = new Set<string>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

/** True from 768 px up: the detail panel docks beside the board; below it opens as a full-width dialog. */
function useDesktop() {
  const query = '(min-width: 768px)';
  const [desk, setDesk] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setDesk(mql.matches);
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, []);
  return desk;
}

function sameOrder(a: readonly BoardItem[], b: readonly BoardItem[]) {
  return (
    a.length === b.length && a.every((it, i) => it.id === b[i]?.id && it.column === b[i]?.column)
  );
}

function Card({
  item,
  index,
  columns,
  onMove,
  onKeyMove,
  menu,
  onMenuTarget,
  onOpenMenu,
  onOpen,
  onPick,
  onDelete,
  draggable,
  onDragStart,
  meta,
  selected,
  onClick,
}: {
  item: BoardItem;
  index: number;
  columns: KanbanColumn[];
  onMove: (to: string) => void;
  onKeyMove: (key: MoveKey) => void;
  menu: CardMenu;
  onMenuTarget: () => void;
  onOpenMenu: (el: HTMLElement) => void;
  onOpen?: () => void;
  /** Click on the card body: a plain click opens it, Shift or Ctrl/Cmd adds it to the selection. */
  onClick: (modifier: boolean) => void;
  selected: boolean;
  /** M on a focused card: opens the column picker next to the card. */
  onPick: (el: HTMLElement) => void;
  onDelete: () => void;
  draggable?: boolean;
  onDragStart?: () => void;
  meta?: ReactNode;
}) {
  const t = useDataT();
  const prev = columns[index - 1];
  const next = columns[index + 1];
  const onKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    // Only the card itself handles these keys, not the buttons inside it.
    if (e.target !== e.currentTarget) return;
    if ((e.key === 'Enter' || e.key === ' ') && onOpen) {
      e.preventDefault();
      onOpen();
      return;
    }
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      onPick(e.currentTarget);
      return;
    }
    if (e.key === 'Delete') {
      e.preventDefault();
      onDelete();
      return;
    }
    if (!MOVE_KEYS.has(e.key)) return;
    e.preventDefault();
    onKeyMove(e.key as MoveKey);
  };
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: a card is a list item; aria-selected marks it picked for screen readers
    <li
      data-card-id={item.id}
      aria-selected={selected}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a card is an app control, arrow keys move it
      tabIndex={0}
      draggable={draggable}
      onDragStart={onDragStart}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        // The arrow and menu buttons inside the card keep their own clicks.
        if ((e.target as HTMLElement).closest('button')) return;
        onClick(e.shiftKey || e.ctrlKey || e.metaKey);
      }}
      onContextMenu={(e) => {
        onMenuTarget();
        menu.onContextMenu?.(e);
      }}
      onTouchStart={(e) => {
        onMenuTarget();
        menu.onTouchStart?.(e);
      }}
      onTouchMove={menu.onTouchMove}
      onTouchEnd={menu.onTouchEnd}
      onTouchCancel={menu.onTouchCancel}
      className={cx(
        'flex cursor-pointer items-center gap-2 rounded-blue-design-sm border bg-bg p-2 text-sm',
        selected ? 'border-acc bg-acc/10' : 'border-line',
      )}
    >
      <span
        className={cx('h-6 w-1 shrink-0 rounded-full', toneBar[item.tone ?? 'acc'])}
        aria-hidden
      />
      {draggable && <GripVertical className="size-4 shrink-0 cursor-grab text-mute" aria-hidden />}
      <div className="min-w-0 flex-1">
        <span className="break-words">{item.title}</span>
        {meta && <div className="mt-1 text-xs text-mute">{meta}</div>}
      </div>
      <IconButton
        icon={<ArrowLeft className="size-4" />}
        label={t('Data.Kanban.Move.Button.Label', {
          title: item.title,
          column: prev?.title ?? t('Data.Kanban.Move.Previous'),
        })}
        disabled={!prev}
        onClick={() => prev && onMove(prev.id)}
        className="max-sm:size-11"
      />
      <IconButton
        icon={<ArrowRight className="size-4" />}
        label={t('Data.Kanban.Move.Button.Label', {
          title: item.title,
          column: next?.title ?? t('Data.Kanban.Move.Next'),
        })}
        disabled={!next}
        onClick={() => next && onMove(next.id)}
        className="max-sm:size-11"
      />
      {/* Phone only: the card menu is the way to move to any lane, since a drag across lanes is hard on touch. */}
      <span className="hidden max-sm:block">
        <IconButton
          icon={<EllipsisVertical className="size-4" />}
          label={t('Data.Kanban.Card.Menu.Label', { title: item.title })}
          onClick={(e) => onOpenMenu(e.currentTarget)}
          className="max-sm:size-11"
        />
      </span>
    </li>
  );
}

export function Kanban({
  items,
  columns,
  onChange,
  onOpen,
  variant = 'lanes',
  renderMeta,
}: KanbanProps) {
  const t = useDataT();
  const ids = columns.map((c) => c.id);
  const lists = cardsByColumn(items, ids);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [active, setActive] = useState(ids[0] ?? '');
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirmFor, setConfirmFor] = useState<string | null>(null);
  // The card open in the detail panel, and the cards picked with Shift, Ctrl or Cmd.
  const [detailId, setDetailId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const desktop = useDesktop();
  const menu = useContextMenu();
  const root = useRef<HTMLDivElement>(null);
  // A moved card is remounted in its new column, so focus is restored by id after the list changes.
  const keepFocus = useRef<string | null>(null);

  // No dependency list on purpose: it runs after every render and does nothing unless a key move set keepFocus.
  useEffect(() => {
    const id = keepFocus.current;
    if (!id) return;
    keepFocus.current = null;
    const cards = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-card-id]') ?? []);
    cards.find((n) => n.dataset.cardId === id)?.focus();
  });

  // Phone lanes: which lane the snap strip shows, kept in step with the scroll position.
  const [lane, setLane] = useState(0);
  const onLaneScroll = () => {
    const el = root.current;
    if (!el) return;
    const offsets = Array.from(el.children, (n) => (n as HTMLElement).offsetLeft);
    setLane(nearestLane(offsets, el.scrollLeft));
  };
  const goLane = (i: number) => {
    const el = root.current;
    const node = el?.children[i] as HTMLElement | undefined;
    if (!el || !node) return;
    setLane(i);
    el.scrollTo({ left: node.offsetLeft, behavior: 'smooth' });
  };
  const openMenu = (id: string, el: HTMLElement) => {
    setMenuFor(id);
    const r = el.getBoundingClientRect();
    menu.props.onContextMenu?.({
      preventDefault: () => {},
      currentTarget: el,
      clientX: r.left,
      clientY: r.bottom,
    } as unknown as MouseEvent<HTMLElement>);
  };

  // Every move and delete is one undo step: the strip keeps the list it replaced, and Undo restores it.
  const [undo, setUndo] = useState<{
    id: string;
    text: string;
    action: string;
    before: BoardItem[];
  } | null>(null);
  // Polite live region: the text of the last change, read out by screen readers.
  const [announce, setAnnounce] = useState('');
  const [picker, setPicker] = useState<{
    id: string;
    x: number;
    y: number;
    el: HTMLElement;
  } | null>(null);

  // `id` is the card to focus afterwards; bulk actions pass null.
  const commit = (id: string | null, next: BoardItem[], text: string, action: string) => {
    keepFocus.current = id;
    setUndo({ id: id ?? '', text, action, before: items });
    setAnnounce(text);
    onChange(next);
  };
  // Shift/Ctrl click only selects (bulk bar); a plain click opens the card in the panel.
  const clickCard = (id: string, modifier: boolean) => {
    if (modifier) {
      setDetailId(null);
      setSelected((s) => selectionAfterClick(s, id, true));
    } else openDetail(id);
  };
  // Opening a card (Enter, click, Ouvrir) shows it in the detail panel and clears the multi-selection.
  const openDetail = (id: string) => {
    setSelected([]);
    setDetailId(id);
    onOpen?.(id);
  };
  const closeDetail = () => {
    keepFocus.current = detailId;
    setDetailId(null);
  };
  const saveCard = (id: string, patch: Pick<BoardItem, 'title' | 'notes' | 'labels'>) => {
    const card = items.find((i) => i.id === id);
    if (!card) return;
    const next = items.map((i) => (i.id === id ? { ...i, ...patch } : i));
    commit(
      id,
      next,
      t('Data.Kanban.Detail.Saved.Label', { title: patch.title ?? card.title }),
      t('Data.Kanban.Undo.Edit.Label'),
    );
  };
  // Bulk actions: one commit each, so one Undo restores every selected card.
  const moveSelected = (column: string) => {
    if (selected.length === 0) return;
    const name = columns.find((c) => c.id === column)?.title ?? '';
    commit(
      null,
      moveMany(items, selected, column),
      t('Data.Kanban.Selection.Moved.Label', { count: selected.length, column: name }),
      t('Data.Kanban.Undo.Move.Label'),
    );
    setSelected([]);
  };
  const deleteSelected = () => {
    if (selected.length === 0) return;
    commit(
      null,
      removeMany(items, selected),
      t('Data.Kanban.Selection.Deleted.Label', { count: selected.length }),
      t('Data.Kanban.Undo.Label'),
    );
    setSelected([]);
  };
  const recordMove = (id: string, next: BoardItem[]) => {
    const after = next.find((i) => i.id === id);
    if (!after || sameOrder(items, next)) return;
    const column = columns.find((c) => c.id === after.column)?.title ?? '';
    commit(
      id,
      next,
      t('Data.Kanban.Moved.Label', { title: after.title, column }),
      t('Data.Kanban.Undo.Move.Label'),
    );
  };
  const move = (id: string, to: string, before?: string) =>
    recordMove(id, moveCard(items, id, to, before));
  const moveKeyed = (id: string, key: MoveKey) => {
    const next = moveByKey(items, ids, id, key);
    if (next) recordMove(id, next);
  };
  // Delete removes at once and offers Undo in the strip, from the keyboard and from the confirm dialog.
  const deleteKeyed = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    commit(
      id,
      items.filter((i) => i.id !== id),
      t('Data.Kanban.Deleted.Label', { title: item.title }),
      t('Data.Kanban.Undo.Label'),
    );
  };
  const undoLast = () => {
    if (!undo) return;
    keepFocus.current = undo.id;
    setUndo(null);
    setAnnounce(t('Data.Kanban.Undone.Label'));
    onChange(undo.before);
  };

  // M opens a column picker beside the card: the card's own column is disabled, Escape closes it.
  const openPicker = (id: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setPicker({ id, x: r.left, y: r.bottom, el });
  };
  const pickerCard = picker ? items.find((i) => i.id === picker.id) : undefined;
  const pickerItems: MenuItem[] =
    picker && pickerCard
      ? columns.map((c) => ({
          id: `column-${c.id}`,
          label: c.title,
          icon: c.icon ?? Columns3,
          disabled: c.id === (pickerCard.column ?? ids[0]),
          run: () => move(picker.id, c.id),
        }))
      : [];
  const pickerMenu = (
    <FloatingMenu
      items={pickerItems}
      open={!!pickerCard}
      x={picker?.x ?? 0}
      y={picker?.y ?? 0}
      onClose={() => setPicker(null)}
      opener={picker?.el}
      title={t('Data.Kanban.Picker.Label')}
    />
  );
  const liveRegion = (
    <div aria-live="polite" className="sr-only">
      {announce}
    </div>
  );

  const menuCard = items.find((i) => i.id === menuFor);
  const menuItems: MenuItem[] = menuCard
    ? [
        {
          id: 'open',
          label: t('Data.Kanban.Menu.Open.Label'),
          icon: ExternalLink,
          run: () => openDetail(menuCard.id),
        },
        ...columns.map((c) => ({
          id: `column-${c.id}`,
          label: t('Data.Kanban.Menu.MoveTo.Label', { column: c.title }),
          icon: Columns3,
          disabled: c.id === menuCard.column,
          run: () => move(menuCard.id, c.id),
        })),
        {
          id: 'top',
          label: t('Data.Kanban.Menu.Top.Label'),
          icon: ArrowUpToLine,
          separatorBefore: true,
          run: () =>
            move(menuCard.id, menuCard.column ?? '', lists[menuCard.column ?? '']?.[0]?.id),
        },
        {
          id: 'delete',
          label: t('Data.Kanban.Menu.Delete.Label'),
          icon: Trash2,
          danger: true,
          separatorBefore: true,
          run: () => setConfirmFor(menuCard.id),
        },
      ]
    : [];
  const confirmCard = items.find((i) => i.id === confirmFor);

  const contextMenu = (
    <FloatingMenu
      items={menuItems}
      open={menu.open && !!menuCard}
      x={menu.x}
      y={menu.y}
      onClose={menu.close}
      opener={menu.opener}
      title={menuCard?.title}
    />
  );
  const deleteDialog = (
    <Dialog
      open={!!confirmCard}
      onClose={() => setConfirmFor(null)}
      title={t('Data.Kanban.Delete.Title')}
      footer={
        <>
          <Button
            variant="secondary"
            icon={<X className="size-4" />}
            onClick={() => setConfirmFor(null)}
          >
            {t('Data.Kanban.Delete.Cancel')}
          </Button>
          <Button
            variant="danger"
            icon={<Trash2 className="size-4" />}
            onClick={() => {
              if (confirmFor) deleteKeyed(confirmFor);
              setConfirmFor(null);
            }}
          >
            {t('Data.Kanban.Delete.Confirm')}
          </Button>
        </>
      }
    >
      {confirmCard ? t('Data.Kanban.Delete.Body', { title: confirmCard.title }) : null}
    </Dialog>
  );

  const undoStrip = undo ? (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-blue-design-sm border border-line bg-panel p-2 text-sm">
      <span className="min-w-0 break-words">{undo.text}</span>
      <Button variant="secondary" icon={<Undo2 className="size-4" />} onClick={undoLast}>
        {undo.action}
      </Button>
    </div>
  ) : null;

  // Detail panel: one card (its editor) or, with several cards picked, only the count.
  // Several cards picked: the panel stays closed and the bulk bar carries the count and actions.
  const detailItem = items.find((i) => i.id === detailId);
  const multi = selected.length > 1;
  const panelBody: ReactNode =
    !multi && detailItem ? (
      <CardDetail
        key={detailItem.id}
        item={detailItem}
        columnTitle={columns.find((c) => c.id === (detailItem.column ?? ids[0]))?.title ?? ''}
        onSave={(patch) => saveCard(detailItem.id, patch)}
        onClose={closeDetail}
      />
    ) : null;
  // Escape closes the panel unless another layer (menu, picker, delete confirm) is open first.
  useEffect(() => {
    if (!detailItem || multi) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || menu.open || picker || confirmFor) return;
      closeDetail();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const shell = (board: ReactNode) => {
    if (!panelBody) return board;
    if (!desktop) {
      return (
        <>
          {board}
          <Dialog open onClose={closeDetail} title={t('Data.Kanban.Detail.Panel.Label')} wide>
            {panelBody}
          </Dialog>
        </>
      );
    }
    return (
      <SplitPane
        id="kanban-detail"
        defaultSize={52}
        min={42}
        max={66}
        start={board}
        end={
          <section
            aria-label={t('Data.Kanban.Detail.Panel.Label')}
            className="h-full min-h-0 overflow-auto rounded-blue-design border border-line bg-panel"
          >
            {panelBody}
          </section>
        }
      />
    );
  };
  const selectionBar =
    selected.length > 0 ? (
      <div
        role="toolbar"
        aria-label={t('Data.Kanban.Selection.Bar.Label')}
        className="mt-2 flex flex-wrap items-center gap-2 rounded-blue-design-sm border border-acc bg-panel p-2 text-sm"
      >
        <span className="mr-auto font-semibold">
          {t('Data.Kanban.Selection.Count', { count: selected.length })}
        </span>
        {columns.map((c) => (
          <Button
            key={c.id}
            variant="secondary"
            icon={<Columns3 className="size-4" />}
            onClick={() => moveSelected(c.id)}
          >
            {t('Data.Kanban.Menu.MoveTo.Label', { column: c.title })}
          </Button>
        ))}
        <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={deleteSelected}>
          {t('Data.Kanban.Selection.Delete.Label')}
        </Button>
        <Button variant="secondary" icon={<X className="size-4" />} onClick={() => setSelected([])}>
          {t('Data.Kanban.Selection.Clear.Label')}
        </Button>
      </div>
    ) : null;

  if (variant === 'tabs') {
    const col = columns.find((c) => c.id === active) ?? columns[0];
    const idx = columns.findIndex((c) => c.id === col?.id);
    return shell(
      <div ref={root} className="text-fg">
        <div
          role="tablist"
          aria-label={t('Data.Kanban.Columns.Label')}
          className="flex gap-1 overflow-x-auto pb-2"
        >
          {columns.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === col?.id}
              onClick={() => setActive(c.id)}
              className={cx(
                'inline-flex cursor-pointer items-center gap-2 rounded-blue-design-sm border px-3 py-1.5 text-sm whitespace-nowrap',
                c.id === col?.id
                  ? 'border-acc bg-acc/15 text-acc'
                  : 'border-line hover:border-acc active:bg-acc/10',
              )}
            >
              {c.title}
              <span className="rounded-full bg-fg/10 px-1.5 text-xs">
                {lists[c.id]?.length ?? 0}
              </span>
            </button>
          ))}
        </div>
        <ul role="tabpanel" className="m-0 flex list-none flex-col gap-2 p-0">
          {(col ? lists[col.id] : [])?.map((it) => (
            <Card
              key={it.id}
              item={it}
              index={idx}
              columns={columns}
              onMove={(to) => move(it.id, to)}
              onKeyMove={(key) => moveKeyed(it.id, key)}
              menu={menu.props}
              onMenuTarget={() => setMenuFor(it.id)}
              onOpenMenu={(el) => openMenu(it.id, el)}
              onPick={(el) => openPicker(it.id, el)}
              onOpen={() => openDetail(it.id)}
              onClick={(mod) => clickCard(it.id, mod)}
              selected={selected.includes(it.id)}
              onDelete={() => deleteKeyed(it.id)}
              meta={renderMeta?.(it)}
            />
          ))}
          {!lists[col?.id ?? '']?.length && (
            <li className="p-4 text-center text-sm text-mute">{t('Data.Kanban.Empty')}</li>
          )}
        </ul>
        {contextMenu}
        {pickerMenu}
        {deleteDialog}
        {selectionBar}
        {undoStrip}
        {liveRegion}
      </div>,
    );
  }

  return shell(
    <>
      {/* Phone only: one lane at a time, with a tab strip that jumps to a lane and follows the scroll. */}
      <div
        role="tablist"
        aria-label={t('Data.Kanban.Columns.Label')}
        className="hidden gap-1 overflow-x-auto pb-2 max-sm:flex"
      >
        {columns.map((c, i) => {
          const Icon = c.icon ?? Columns3;
          const selected = i === lane;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => goLane(i)}
              className={cx(
                'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-blue-design-sm border px-3 text-sm whitespace-nowrap',
                selected
                  ? 'border-acc bg-acc/15 text-acc'
                  : 'border-line hover:border-acc active:bg-acc/10',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {c.title}
              <span className="rounded-full bg-fg/10 px-1.5 text-xs">
                {lists[c.id]?.length ?? 0}
              </span>
            </button>
          );
        })}
      </div>
      <div
        ref={root}
        onScroll={onLaneScroll}
        className="relative grid auto-cols-[minmax(16rem,1fr)] grid-flow-col gap-3 overflow-x-auto text-fg max-sm:snap-x max-sm:snap-mandatory max-sm:auto-cols-[85vw]"
      >
        {columns.map((c, ci) => (
          <section
            key={c.id}
            aria-label={c.title}
            onDragOver={(e) => {
              if (drag) {
                e.preventDefault();
                setOver(c.id);
              }
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              if (drag) move(drag, c.id);
              setDrag(null);
              setOver(null);
            }}
            className={cx(
              'rounded-blue-design border bg-panel p-2 transition-colors max-sm:snap-start',
              over === c.id ? 'border-acc' : 'border-line',
            )}
          >
            <h3 className="m-0 flex items-center justify-between px-1 pb-2 text-sm font-semibold">
              {c.title}
              <span className="rounded-full bg-fg/10 px-2 text-xs text-mute">
                {lists[c.id]?.length ?? 0}
              </span>
            </h3>
            <ul className="m-0 flex min-h-12 list-none flex-col gap-2 p-0">
              {lists[c.id]?.map((it) => (
                <Card
                  key={it.id}
                  item={it}
                  index={ci}
                  columns={columns}
                  draggable
                  onDragStart={() => setDrag(it.id)}
                  onMove={(to) => move(it.id, to)}
                  onKeyMove={(key) => moveKeyed(it.id, key)}
                  menu={menu.props}
                  onMenuTarget={() => setMenuFor(it.id)}
                  onOpenMenu={(el) => openMenu(it.id, el)}
                  onPick={(el) => openPicker(it.id, el)}
                  onOpen={() => openDetail(it.id)}
                  onClick={(mod) => clickCard(it.id, mod)}
                  selected={selected.includes(it.id)}
                  onDelete={() => deleteKeyed(it.id)}
                  meta={renderMeta?.(it)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {contextMenu}
      {pickerMenu}
      {deleteDialog}
      {selectionBar}
      {undoStrip}
      {liveRegion}
    </>,
  );
}

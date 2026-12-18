/**
 * Kanban.tsx: a board of cards in columns, for tracking work through stages.
 *
 * Context: @blue-design/data shows the same records in several shapes. This is the board view: each card
 * sits in one column (for example To do, Doing, Done) and moves when the user drags it or uses
 * the arrow buttons. The card list is the same BoardItem list the calendar uses.
 * What it implements: Kanban renders the columns with their cards in the order of the array
 * (cardsByColumn) and reports every move as a new item list through onChange. Two layouts exist:
 * lanes (side-by-side columns with drag and drop, for desktop) and tabs (one column at a time,
 * for phones). Moving a card is pure logic in board-model.ts (moveCard).
 * Gotcha: the component never edits its own data. The app must store the new list it receives,
 * or the board will snap back to the old order.
 */
import { ArrowLeft, ArrowRight, GripVertical } from 'lucide-react';
import { useState } from 'react';
import { type BoardItem, cardsByColumn, moveCard } from './board-model';
import { useDataT } from './catalog';
import { IconButton } from './table-parts';

export interface KanbanColumn {
  id: string;
  title: string;
}

export interface KanbanProps {
  items: BoardItem[];
  columns: KanbanColumn[];
  onChange: (items: BoardItem[]) => void;
  /** lanes: side-by-side columns with drag and drop. tabs: one column at a time, built for a phone. */
  variant?: 'lanes' | 'tabs';
}

const toneBar = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

function Card({
  item,
  index,
  columns,
  onMove,
  draggable,
  onDragStart,
}: {
  item: BoardItem;
  index: number;
  columns: KanbanColumn[];
  onMove: (to: string) => void;
  draggable?: boolean;
  onDragStart?: () => void;
}) {
  const prev = columns[index - 1];
  const next = columns[index + 1];
  return (
    <li
      draggable={draggable}
      onDragStart={onDragStart}
      className="flex items-center gap-2 rounded-blue-design-sm border border-line bg-bg p-2 text-sm"
    >
      <span
        className={cx('h-6 w-1 shrink-0 rounded-full', toneBar[item.tone ?? 'acc'])}
        aria-hidden
      />
      {draggable && <GripVertical className="size-4 shrink-0 cursor-grab text-mute" aria-hidden />}
      <span className="min-w-0 flex-1 break-words">{item.title}</span>
      <IconButton
        icon={<ArrowLeft className="size-4" />}
        label={`Move ${item.title} to ${prev?.title ?? 'previous'}`}
        disabled={!prev}
        onClick={() => prev && onMove(prev.id)}
      />
      <IconButton
        icon={<ArrowRight className="size-4" />}
        label={`Move ${item.title} to ${next?.title ?? 'next'}`}
        disabled={!next}
        onClick={() => next && onMove(next.id)}
      />
    </li>
  );
}

export function Kanban({ items, columns, onChange, variant = 'lanes' }: KanbanProps) {
  const t = useDataT();
  const ids = columns.map((c) => c.id);
  const lists = cardsByColumn(items, ids);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [active, setActive] = useState(ids[0] ?? '');
  const move = (id: string, to: string, before?: string) =>
    onChange(moveCard(items, id, to, before));

  if (variant === 'tabs') {
    const col = columns.find((c) => c.id === active) ?? columns[0];
    const idx = columns.findIndex((c) => c.id === col?.id);
    return (
      <div className="text-fg">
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
                c.id === col?.id ? 'border-acc bg-acc/15 text-acc' : 'border-line hover:border-acc',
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
            />
          ))}
          {!lists[col?.id ?? '']?.length && (
            <li className="p-4 text-center text-sm text-mute">{t('Data.Kanban.Empty')}</li>
          )}
        </ul>
      </div>
    );
  }

  return (
    <div className="grid auto-cols-[minmax(16rem,1fr)] grid-flow-col gap-3 overflow-x-auto text-fg">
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
            'rounded-blue-design border bg-panel p-2 transition-colors',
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
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

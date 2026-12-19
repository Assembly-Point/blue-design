/**
 * Queue.tsx: an ordered list of work items with a status for each, for tracking what runs next.
 *
 * Context: @blue-design/data shows planning in the Gantt and the board. A queue is different: it is live
 * work that runs one item after another. The user sees what runs now, what waits in order, and
 * what already finished, and can reorder or cancel the waiting items.
 * What it implements: Queue renders three sections (running, waiting, finished), each with a
 * status badge that has text as well as an icon, so the state is never shown by colour alone. A
 * running item shows its progress. Waiting items move with the up and down buttons, or by drag
 * and drop. Cancel asks for a second click before it removes the item. Empty, loading and error
 * states each show their own text. The model is queue-model.ts, so ordering is tested apart from
 * the drawing.
 * Gotcha: the component never edits its own data. Every change is sent through onChange as a new
 * list, and the app must store it, or the queue will snap back to the old order.
 */
import { ArrowDown, ArrowUp, Check, Clock, Play, RotateCcw, X } from 'lucide-react';
import { type DragEvent, type ReactNode, useState } from 'react';
import { type DataMsgKey, useDataT } from './catalog';
import {
  cancelQueueItem,
  moveQueueItem,
  partitionQueue,
  type QueueItem,
  type QueueStatus,
} from './queue-model';
import { IconButton } from './table-parts';

export type QueueState = 'ready' | 'loading' | 'error';

export interface QueueProps {
  items: QueueItem[];
  onChange: (items: QueueItem[]) => void;
  /** When given, every failed item shows a retry button that calls it with the item id. */
  onRetry?: (id: string) => void;
  /** ready shows the list, loading and error show their own text instead. */
  state?: QueueState;
}

const statusIcon = {
  waiting: Clock,
  running: Play,
  done: Check,
  failed: X,
} as const;

const statusTone: Record<QueueStatus, string> = {
  waiting: 'text-mute',
  running: 'text-acc',
  done: 'text-ok',
  failed: 'text-bad',
};

const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

const statusLabelKey: Record<QueueStatus, DataMsgKey> = {
  waiting: 'Data.Queue.Status.Waiting',
  running: 'Data.Queue.Status.Running',
  done: 'Data.Queue.Status.Done',
  failed: 'Data.Queue.Status.Failed',
};

function StatusBadge({ status }: { status: QueueStatus }) {
  const t = useDataT();
  const Icon = statusIcon[status];
  return (
    <span className={cx('inline-flex items-center gap-1 text-xs', statusTone[status])}>
      <Icon aria-hidden="true" size={14} />
      {t(statusLabelKey[status])}
    </span>
  );
}

function Section({
  title,
  items,
  children,
}: {
  title: string;
  items: QueueItem[];
  children: (item: QueueItem) => ReactNode;
}) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-1">
      <h3 className="text-xs font-medium text-mute">
        {title} ({items.length})
      </h3>
      <ol className="flex flex-col gap-1">{items.map((item) => children(item))}</ol>
    </section>
  );
}

export function Queue({ items, onChange, onRetry, state = 'ready' }: QueueProps) {
  const t = useDataT();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const { running, waiting, finished } = partitionQueue(items);

  if (state === 'loading') {
    return (
      <p role="status" aria-busy="true" className="text-sm text-mute">
        {t('Data.Queue.Loading')}
      </p>
    );
  }
  if (state === 'error') {
    return (
      <p role="alert" className="text-sm text-bad">
        {t('Data.Queue.Error')}
      </p>
    );
  }
  if (items.length === 0) {
    return (
      <p className="text-sm text-mute" role="status">
        {t('Data.Queue.Empty')}
      </p>
    );
  }

  const moveWaiting = (id: string, delta: number) => {
    const at = waiting.findIndex((item) => item.id === id);
    const neighbour = waiting[at + delta];
    if (!neighbour) return;
    onChange(moveQueueItem(items, id, items.indexOf(neighbour)));
  };

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    onChange(
      moveQueueItem(
        items,
        dragId,
        items.findIndex((item) => item.id === targetId),
      ),
    );
    setDragId(null);
  };

  const row = (item: QueueItem, isWaiting: boolean) => {
    const onDragStart = (event: DragEvent<HTMLLIElement>) => {
      event.dataTransfer.effectAllowed = 'move';
      setDragId(item.id);
    };
    return (
      <li
        key={item.id}
        draggable={isWaiting}
        onDragStart={isWaiting ? onDragStart : undefined}
        onDragOver={isWaiting ? (event) => event.preventDefault() : undefined}
        onDrop={isWaiting ? () => dropOn(item.id) : undefined}
        className="flex flex-col gap-1 rounded-blue-design-sm border border-line bg-bg p-2 text-sm"
        aria-label={`${items.indexOf(item) + 1}. ${item.title}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-[min(100%,10rem)] flex-1 break-words text-fg">{item.title}</span>
          <StatusBadge status={item.status} />
          {item.status === 'failed' && onRetry && (
            <IconButton
              icon={<RotateCcw size={16} aria-hidden="true" />}
              label={t('Data.Queue.Retry.Action')}
              onClick={() => onRetry(item.id)}
            />
          )}
          {isWaiting && (
            <>
              <IconButton
                icon={<ArrowUp size={16} aria-hidden="true" />}
                label={t('Data.Queue.MoveUp.Action')}
                onClick={() => moveWaiting(item.id, -1)}
                disabled={waiting[0]?.id === item.id}
              />
              <IconButton
                icon={<ArrowDown size={16} aria-hidden="true" />}
                label={t('Data.Queue.MoveDown.Action')}
                onClick={() => moveWaiting(item.id, 1)}
                disabled={waiting.at(-1)?.id === item.id}
              />
              {confirmId === item.id ? (
                <button
                  type="button"
                  className="rounded-blue-design-sm border border-bad px-2 py-1 text-xs text-bad hover:bg-bad/10 active:bg-bad/20"
                  onClick={() => {
                    onChange(cancelQueueItem(items, item.id));
                    setConfirmId(null);
                  }}
                >
                  <X size={14} aria-hidden="true" className="inline" />{' '}
                  {t('Data.Queue.Cancel.Confirm')}
                </button>
              ) : (
                <IconButton
                  icon={<X size={16} aria-hidden="true" />}
                  label={t('Data.Queue.Cancel.Action')}
                  onClick={() => setConfirmId(item.id)}
                />
              )}
            </>
          )}
        </div>
        {item.status === 'running' && item.progress !== undefined && (
          <progress
            className="w-full"
            max={1}
            value={Math.max(0, Math.min(1, item.progress))}
            aria-label={t('Data.Queue.Progress.Label')}
          />
        )}
      </li>
    );
  };

  return (
    <div role="group" className="flex flex-col gap-3" aria-label={t('Data.Queue.Label')}>
      <Section title={t('Data.Queue.Running.Label')} items={running}>
        {(item) => row(item, false)}
      </Section>
      <Section title={t('Data.Queue.Waiting.Label')} items={waiting}>
        {(item) => row(item, true)}
      </Section>
      <Section title={t('Data.Queue.Finished.Label')} items={finished}>
        {(item) => row(item, false)}
      </Section>
    </div>
  );
}

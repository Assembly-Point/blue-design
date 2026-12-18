/**
 * queue-model.ts: the ordering rules behind Queue.tsx, with no React.
 *
 * Context: a queue is a list of work items that run one after another. The view shows the one
 * running, the ones waiting in order, and the ones already finished. This file decides which
 * section an item belongs to and how an item moves, so the rules can be tested without a screen.
 * What it implements: QueueItem (id, title, status, optional progress), partitionQueue (splits the
 * list into running, waiting and finished, keeping each section in its list order), moveQueueItem
 * (moves one id to a new index in the full list) and cancelQueueItem (removes one id).
 * Gotcha: the order of waiting items is the order of the array. Moving an item changes what runs
 * next, so the app must store the list it gets back from onChange.
 */

export type QueueStatus = 'waiting' | 'running' | 'done' | 'failed';

export interface QueueItem {
  id: string;
  title: string;
  status: QueueStatus;
  /** 0 to 1, only shown while the item runs. */
  progress?: number;
}

export interface QueuePartition {
  running: QueueItem[];
  waiting: QueueItem[];
  finished: QueueItem[];
}

/** Every item lands in exactly one section: done and failed both count as finished. */
export function partitionQueue(items: QueueItem[]): QueuePartition {
  const partition: QueuePartition = { running: [], waiting: [], finished: [] };
  for (const item of items) {
    if (item.status === 'running') partition.running.push(item);
    else if (item.status === 'waiting') partition.waiting.push(item);
    else partition.finished.push(item);
  }
  return partition;
}

/** Moves one item to toIndex (clamped to the list). Unknown ids return the list unchanged. */
export function moveQueueItem(items: QueueItem[], id: string, toIndex: number): QueueItem[] {
  const from = items.findIndex((item) => item.id === id);
  if (from < 0) return items;
  const to = Math.max(0, Math.min(items.length - 1, toIndex));
  if (to === from) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved) next.splice(to, 0, moved);
  return next;
}

/** Removes one item from the queue. */
export function cancelQueueItem(items: QueueItem[], id: string): QueueItem[] {
  return items.filter((item) => item.id !== id);
}

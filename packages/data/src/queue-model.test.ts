import { describe, expect, it } from 'vitest';
import { cancelQueueItem, moveQueueItem, partitionQueue, type QueueItem } from './queue-model';

const items: QueueItem[] = [
  { id: 'a', title: 'Import', status: 'done' },
  { id: 'b', title: 'Resize', status: 'running', progress: 0.4 },
  { id: 'c', title: 'Tag', status: 'waiting' },
  { id: 'd', title: 'Export', status: 'failed' },
  { id: 'e', title: 'Index', status: 'waiting' },
];

describe('partitionQueue', () => {
  it('puts every item in exactly one section, keeping list order', () => {
    const { running, waiting, finished } = partitionQueue(items);
    expect(running.map((i) => i.id)).toEqual(['b']);
    expect(waiting.map((i) => i.id)).toEqual(['c', 'e']);
    expect(finished.map((i) => i.id)).toEqual(['a', 'd']);
    expect(running.length + waiting.length + finished.length).toBe(items.length);
  });

  it('is all empty for an empty queue', () => {
    expect(partitionQueue([])).toEqual({ running: [], waiting: [], finished: [] });
  });
});

describe('moveQueueItem', () => {
  it('moves one id down to the given index', () => {
    expect(moveQueueItem(items, 'c', 4).map((i) => i.id)).toEqual(['a', 'b', 'd', 'e', 'c']);
  });

  it('moves one id up to the given index', () => {
    expect(moveQueueItem(items, 'e', 2).map((i) => i.id)).toEqual(['a', 'b', 'e', 'c', 'd']);
  });

  it('clamps the index and returns the same list for unknown ids or no move', () => {
    expect(moveQueueItem(items, 'a', 99).at(-1)?.id).toBe('a');
    expect(moveQueueItem(items, 'zzz', 0)).toBe(items);
    expect(moveQueueItem(items, 'c', 2)).toBe(items);
  });
});

describe('cancelQueueItem', () => {
  it('removes only the given id', () => {
    expect(cancelQueueItem(items, 'c').map((i) => i.id)).toEqual(['a', 'b', 'd', 'e']);
  });
});

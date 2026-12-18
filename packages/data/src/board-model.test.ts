import { describe, expect, it } from 'vitest';
import {
  addMonths,
  type BoardItem,
  cardsByColumn,
  ITEM_MOVE_DAYS,
  isoDate,
  itemsByDay,
  keyboardTargetDate,
  monthGrid,
  moveByKey,
  moveCard,
  nearestLane,
  parseIso,
  rescheduleItem,
  weekDays,
} from './board-model';

const move = (from: string, key: string, mode: 'month' | 'week' = 'month', today = '2026-12-17') =>
  keyboardTargetDate(parseIso(from), key, mode, parseIso(today));

/** ISO day that a calendar key moves to; fails the test when the key is not a calendar key. */
function iso(from: string, key: string, mode: 'month' | 'week' = 'month', today = '2026-12-17') {
  const d = move(from, key, mode, today);
  if (!d) throw new Error(`no calendar target for ${key}`);
  return isoDate(d);
}

describe('calendar keyboard targets', () => {
  it('moves one day left and right, one week up and down', () => {
    expect(iso('2026-12-17', 'ArrowRight')).toBe('2026-12-18');
    expect(iso('2026-12-17', 'ArrowLeft')).toBe('2026-12-16');
    expect(iso('2026-12-17', 'ArrowDown')).toBe('2026-12-24');
    expect(iso('2026-12-17', 'ArrowUp')).toBe('2026-12-10');
  });
  it('wraps across month and year edges', () => {
    expect(iso('2026-12-31', 'ArrowRight')).toBe('2027-01-01');
    expect(iso('2027-01-01', 'ArrowLeft')).toBe('2026-12-31');
    expect(iso('2026-12-28', 'ArrowDown')).toBe('2027-01-04');
  });
  it('pages by month, clamping the day to the target month', () => {
    expect(iso('2026-01-31', 'PageDown')).toBe('2026-02-28');
    expect(iso('2026-03-31', 'PageUp')).toBe('2026-02-28');
    expect(iso('2026-12-17', 'PageDown')).toBe('2027-01-17');
  });
  it('handles the leap day in a leap year and not in a common year', () => {
    expect(iso('2028-03-31', 'PageUp')).toBe('2028-02-29');
    expect(iso('2027-03-31', 'PageUp')).toBe('2027-02-28');
    expect(iso('2028-02-29', 'ArrowRight')).toBe('2028-03-01');
    expect(isoDate(addMonths(parseIso('2028-02-29'), 12))).toBe('2029-02-28');
  });
  it('pages by week in week mode', () => {
    expect(iso('2026-12-17', 'PageDown', 'week')).toBe('2026-12-24');
    expect(iso('2026-12-17', 'PageUp', 'week')).toBe('2026-12-10');
  });
  it('goes to today on Home and ignores other keys', () => {
    expect(iso('2026-05-02', 'Home', 'month', '2026-12-17')).toBe('2026-12-17');
    expect(move('2026-12-17', 'Enter')).toBeNull();
    expect(move('2026-12-17', 'a')).toBeNull();
  });
});

const items: BoardItem[] = [
  { id: '1', title: 'a', column: 'todo', date: '2026-12-17' },
  { id: '2', title: 'b', column: 'todo' },
  { id: '3', title: 'c', column: 'done', date: '2026-12-17' },
];

describe('board model', () => {
  it('groups cards, defaulting to the first column', () => {
    const g = cardsByColumn([...items, { id: '4', title: 'd' }], ['todo', 'doing', 'done']);
    expect(g.todo?.map((i) => i.id)).toEqual(['1', '2', '4']);
    expect(g.doing).toEqual([]);
  });
  it('moves a card before another or to the end of a column', () => {
    expect(moveCard(items, '1', 'done', '3').map((i) => `${i.id}:${i.column}`)).toEqual([
      '2:todo',
      '1:done',
      '3:done',
    ]);
    expect(moveCard(items, '1', 'done').map((i) => i.id)).toEqual(['2', '3', '1']);
    expect(moveCard(items, '1', 'doing').find((i) => i.id === '1')?.column).toBe('doing');
  });
  it('builds a month grid starting on Monday', () => {
    const weeks = monthGrid(2026, 11, 1);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(isoDate(weeks[0]?.[0] as Date)).toBe('2026-11-30');
    expect(isoDate(weeks[weeks.length - 1]?.[6] as Date)).toBe('2027-01-03');
  });
  it('lists a week and indexes items by day', () => {
    expect(weekDays(new Date(2026, 11, 17), 1).map(isoDate)[0]).toBe('2026-12-14');
    expect(itemsByDay(items).get('2026-12-17')).toHaveLength(2);
  });
  it('moves a card with the arrow keys, or refuses when it cannot move', () => {
    const board: BoardItem[] = [
      { id: '1', title: 'a', column: 'todo' },
      { id: '2', title: 'b', column: 'todo' },
      { id: '3', title: 'c', column: 'todo' },
      { id: '4', title: 'd', column: 'doing' },
    ];
    const cols = ['todo', 'doing', 'done'];
    const order = (r: BoardItem[] | null) => r?.map((i) => i.id);
    expect(order(moveByKey(board, cols, '2', 'ArrowRight'))).toEqual(['1', '3', '4', '2']);
    expect(moveByKey(board, cols, '1', 'ArrowLeft')).toBeNull();
    expect(order(moveByKey(board, cols, '1', 'ArrowDown'))).toEqual(['2', '1', '3', '4']);
    expect(order(moveByKey(board, cols, '3', 'ArrowUp'))).toEqual(['1', '3', '2', '4']);
    expect(moveByKey(board, cols, '1', 'ArrowUp')).toBeNull();
    expect(moveByKey(board, cols, '3', 'ArrowDown')).toBeNull();
    const done = moveByKey(board, cols, '4', 'ArrowRight');
    expect(order(done)).toEqual(['1', '2', '3', '4']);
    expect(done?.find((i) => i.id === '4')?.column).toBe('done');
  });
});

describe('nearestLane', () => {
  // Lanes at 85vw of a 390 px phone (331.5 px) plus a 12 px gap: left edges 0, 343.5, 687.
  const offsets = [0, 343.5, 687];
  it('reports the lane under the scroll position', () => {
    expect(nearestLane(offsets, 0)).toBe(0);
    expect(nearestLane(offsets, 300)).toBe(1);
    expect(nearestLane(offsets, 1000)).toBe(2);
  });
  it('falls back to the first lane when there are none', () => {
    expect(nearestLane([], 120)).toBe(0);
  });
});

describe('rescheduleItem', () => {
  const items: BoardItem[] = [
    { id: 'a', title: 'Semis', date: '2026-12-01' },
    { id: 'b', title: 'Récolte', date: '2026-12-03', tone: 'ok' },
  ];
  it('moves one item to the new day and keeps its other fields', () => {
    const next = rescheduleItem(items, 'a', '2026-12-02');
    expect(next[0]).toEqual({ id: 'a', title: 'Semis', date: '2026-12-02' });
    expect(next[1]).toBe(items[1]);
  });
  it('returns the same list when the day does not change or the id is unknown', () => {
    expect(rescheduleItem(items, 'a', '2026-12-01')).toBe(items);
    expect(rescheduleItem(items, 'zz', '2026-12-05')).toBe(items);
  });
  it('shifts by the Alt+Arrow step: one day sideways, one week up or down', () => {
    expect(ITEM_MOVE_DAYS.ArrowRight).toBe(1);
    expect(ITEM_MOVE_DAYS.ArrowLeft).toBe(-1);
    expect(ITEM_MOVE_DAYS.ArrowDown).toBe(7);
    expect(ITEM_MOVE_DAYS.ArrowUp).toBe(-7);
  });
});

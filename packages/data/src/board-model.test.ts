import { describe, expect, it } from 'vitest';
import {
  type BoardItem,
  cardsByColumn,
  isoDate,
  itemsByDay,
  monthGrid,
  moveCard,
  weekDays,
} from './board-model';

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
});

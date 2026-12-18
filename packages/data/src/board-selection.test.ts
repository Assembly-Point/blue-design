import { describe, expect, it } from 'vitest';
import { type BoardItem, moveMany, removeMany, selectionAfterClick } from './board-model';

const items: BoardItem[] = [
  { id: 'a', title: 'Semer', column: 'todo' },
  { id: 'b', title: 'Arroser', column: 'todo' },
  { id: 'c', title: 'Récolter', column: 'doing' },
  { id: 'd', title: 'Vendre', column: 'done' },
];

describe('selectionAfterClick', () => {
  it('a plain click clears the selection', () => {
    expect(selectionAfterClick(['a', 'b'], 'c', false)).toEqual([]);
  });

  it('Shift or Ctrl adds cards and keeps the others', () => {
    const once = selectionAfterClick([], 'a', true);
    expect(selectionAfterClick(once, 'c', true)).toEqual(['a', 'c']);
  });

  it('a modifier click on a selected card removes only that card', () => {
    expect(selectionAfterClick(['a', 'c'], 'a', true)).toEqual(['c']);
  });
});

describe('moveMany', () => {
  it('moves every selected card to the column and keeps the rest in place', () => {
    const next = moveMany(items, ['a', 'c'], 'done');
    expect(next.filter((i) => i.column === 'done').map((i) => i.id)).toEqual(['d', 'a', 'c']);
    expect(next.find((i) => i.id === 'b')?.column).toBe('todo');
    expect(next).toHaveLength(items.length);
  });
});

describe('removeMany', () => {
  it('drops exactly the selected cards', () => {
    expect(removeMany(items, ['b', 'd']).map((i) => i.id)).toEqual(['a', 'c']);
  });
});

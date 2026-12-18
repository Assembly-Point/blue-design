import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { BoardItem } from './board-model';
import { Kanban, type KanbanColumn } from './Kanban';

const columns: KanbanColumn[] = [
  { id: 'todo', title: 'À faire' },
  { id: 'doing', title: 'En cours' },
  { id: 'done', title: 'Terminé' },
];
const start: BoardItem[] = [
  { id: 'a', title: 'Semer', column: 'todo' },
  { id: 'b', title: 'Arroser', column: 'todo' },
  { id: 'c', title: 'Récolter', column: 'doing' },
];

// A controlled board, the way an app uses Kanban: it stores the list it receives.
function Board({ onOpen }: { onOpen?: (id: string) => void }) {
  const [items, setItems] = useState(start);
  return (
    <Kanban
      items={items}
      columns={columns}
      onChange={(next) => {
        setItems(next);
        spy(next);
      }}
      onOpen={onOpen}
    />
  );
}
const spy = vi.fn<(items: BoardItem[]) => void>();

const card = (title: string) => {
  const el = screen.getByText(title).closest('li');
  if (!el) throw new Error(`no card ${title}`);
  return el;
};

describe('Kanban keyboard and menu', () => {
  it('Enter on a focused card opens it with the card id', () => {
    const onOpen = vi.fn();
    render(<Board onOpen={onOpen} />);
    fireEvent.keyDown(card('Semer'), { key: 'Enter' });
    expect(onOpen).toHaveBeenCalledWith('a');
  });

  it('ArrowRight moves the card to the next column and keeps it there', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Semer'), { key: 'ArrowRight' });
    const last = spy.mock.calls.at(-1)?.[0] ?? [];
    expect(last.find((i) => i.id === 'a')?.column).toBe('doing');
  });

  it('Shift+ArrowRight also moves the focused card one column right', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Semer'), { key: 'ArrowRight', shiftKey: true });
    const last = spy.mock.calls.at(-1)?.[0] ?? [];
    expect(last.find((i) => i.id === 'a')?.column).toBe('doing');
  });

  it('a contextmenu on a card opens a menu whose first action is Ouvrir', () => {
    const onOpen = vi.fn();
    render(<Board onOpen={onOpen} />);
    fireEvent.contextMenu(card('Semer'));
    const first = within(screen.getByRole('menu')).getAllByRole('menuitem')[0] as HTMLElement;
    expect(first.textContent).toContain('Ouvrir');
    fireEvent.click(first);
    expect(onOpen).toHaveBeenCalledWith('a');
  });

  it('Delete removes the card and Undo puts it back at its place', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Arroser'), { key: 'Delete' });
    expect(screen.queryByText('Arroser')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Annuler la suppression' }));
    const order = (spy.mock.calls.at(-1)?.[0] ?? []).map((i) => i.id);
    expect(order).toEqual(['a', 'b', 'c']);
    expect(screen.getByText('Arroser')).toBeTruthy();
  });
});

describe('Kanban column picker and move undo', () => {
  const announced = () =>
    (document.querySelector('[aria-live="polite"]')?.textContent ?? '').replace(/\s/g, ' ');

  it('M opens a column picker, and the card column is disabled', () => {
    render(<Board />);
    fireEvent.keyDown(card('Semer'), { key: 'm' });
    const menu = within(screen.getByRole('menu'));
    const rows = menu.getAllByRole('menuitem') as HTMLButtonElement[];
    expect(rows.map((r) => r.textContent)).toEqual(
      ['À faire', 'En cours', 'Terminé'].map((c) => expect.stringContaining(c)),
    );
    expect(rows.map((r) => r.getAttribute('aria-disabled') === 'true')).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('choosing a column moves the card there, and Undo restores the whole list in one step', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Semer'), { key: 'm' });
    fireEvent.click(screen.getByRole('menuitem', { name: /En cours/ }));
    const moved = spy.mock.calls.at(-1)?.[0] ?? [];
    expect(moved.find((i) => i.id === 'a')?.column).toBe('doing');
    expect(announced()).toBe('« Semer » déplacée vers En cours.');
    fireEvent.click(screen.getByRole('button', { name: 'Annuler le déplacement' }));
    const restored = spy.mock.calls.at(-1)?.[0] ?? [];
    expect(restored.map((i) => [i.id, i.column])).toEqual([
      ['a', 'todo'],
      ['b', 'todo'],
      ['c', 'doing'],
    ]);
    expect(announced()).toBe('Action annulée.');
  });

  it('Escape closes the picker without moving the card', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Semer'), { key: 'm' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('a keyboard move is one undo step, and the change is announced', () => {
    spy.mockClear();
    render(<Board />);
    fireEvent.keyDown(card('Arroser'), { key: 'ArrowRight' });
    expect(announced()).toBe('« Arroser » déplacée vers En cours.');
    fireEvent.click(screen.getByRole('button', { name: 'Annuler le déplacement' }));
    const order = (spy.mock.calls.at(-1)?.[0] ?? []).map((i) => [i.id, i.column]);
    expect(order).toEqual([
      ['a', 'todo'],
      ['b', 'todo'],
      ['c', 'doing'],
    ]);
  });
});

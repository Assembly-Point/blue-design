import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { BoardItem } from './board-model';
import { Kanban, type KanbanColumn } from './Kanban';
import { CardDetail } from './KanbanDetail';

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

function Board({ onSave }: { onSave?: (items: BoardItem[]) => void }) {
  const [items, setItems] = useState(start);
  return (
    <Kanban
      items={items}
      columns={columns}
      onChange={(next) => {
        setItems(next);
        onSave?.(next);
      }}
    />
  );
}

const cardOf = (title: string) => {
  const el = screen.getByText(title).closest('li');
  if (!el) throw new Error(`no card ${title}`);
  return el;
};

describe('CardDetail follows the card', () => {
  it('shows the restored title when the board changes under the panel', () => {
    const card: BoardItem = { id: 'a', title: 'Semer', column: 'todo' };
    const onSave = vi.fn();
    const { rerender } = render(
      <CardDetail item={card} columnTitle="À faire" onSave={onSave} onClose={() => {}} />,
    );
    fireEvent.change(screen.getByDisplayValue('Semer'), { target: { value: 'Semer plus' } });
    rerender(
      <CardDetail
        item={{ ...card, title: 'Semer tôt' }}
        columnTitle="À faire"
        onSave={onSave}
        onClose={() => {}}
      />,
    );
    expect(screen.getByDisplayValue('Semer tôt')).toBeTruthy();
    expect(screen.queryByDisplayValue('Semer plus')).toBeNull();
  });
});

describe('Kanban card detail and selection', () => {
  it('a click opens the card in the detail panel', () => {
    render(<Board />);
    fireEvent.click(cardOf('Semer'));
    expect(screen.getByDisplayValue('Semer')).toBeTruthy();
  });

  it('Escape closes the panel and returns focus to the card', () => {
    render(<Board />);
    fireEvent.click(cardOf('Semer'));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByDisplayValue('Semer')).toBeNull();
    expect(document.activeElement).toBe(cardOf('Semer'));
  });

  it('Shift-click twice selects two cards, shows the bulk bar and does not open the panel', () => {
    render(<Board />);
    fireEvent.click(cardOf('Semer'), { shiftKey: true });
    fireEvent.click(cardOf('Arroser'), { shiftKey: true });
    expect(cardOf('Semer').getAttribute('aria-selected')).toBe('true');
    expect(cardOf('Arroser').getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('toolbar', { name: 'Sélection' }).textContent).toContain(
      '2 cartes sélectionnées',
    );
    expect(screen.queryByRole('region', { name: 'Détail de la carte' })).toBeNull();
    expect(screen.queryByDisplayValue('Semer')).toBeNull();
  });

  it('Ctrl-click on a second card selects it without opening the panel', () => {
    render(<Board />);
    fireEvent.click(cardOf('Semer'), { ctrlKey: true });
    fireEvent.click(cardOf('Arroser'), { ctrlKey: true });
    expect(screen.queryByDisplayValue('Arroser')).toBeNull();
    expect(screen.queryByDisplayValue('Semer')).toBeNull();
  });

  it('one selected card shows the singular count', () => {
    render(<Board />);
    fireEvent.click(cardOf('Semer'), { shiftKey: true });
    expect(screen.getByRole('toolbar', { name: 'Sélection' }).textContent).toContain(
      '1 carte sélectionnée',
    );
  });

  it('a bulk move sends every selected card to the column and one Undo restores them', () => {
    const spy = vi.fn<(items: BoardItem[]) => void>();
    render(<Board onSave={spy} />);
    fireEvent.click(cardOf('Semer'), { shiftKey: true });
    fireEvent.click(cardOf('Récolter'), { shiftKey: true });
    fireEvent.click(screen.getByRole('button', { name: 'Déplacer vers Terminé' }));
    const moved = spy.mock.calls[0]?.[0] ?? [];
    expect(moved.filter((i) => i.column === 'done').map((i) => i.id)).toEqual(['a', 'c']);
    fireEvent.click(screen.getByRole('button', { name: 'Annuler le déplacement' }));
    const undone = spy.mock.calls[1]?.[0] ?? [];
    expect(undone.find((i) => i.id === 'a')?.column).toBe('todo');
    expect(undone.find((i) => i.id === 'c')?.column).toBe('doing');
  });

  it('saving an edit in the panel changes the card title in the board', () => {
    const spy = vi.fn<(items: BoardItem[]) => void>();
    render(<Board onSave={spy} />);
    fireEvent.click(cardOf('Semer'));
    fireEvent.change(screen.getByDisplayValue('Semer'), { target: { value: 'Semer tôt' } });
    fireEvent.click(screen.getByRole('button', { name: 'Appliquer les modifications' }));
    expect(spy.mock.calls[0]?.[0].find((i) => i.id === 'a')?.title).toBe('Semer tôt');
  });
});

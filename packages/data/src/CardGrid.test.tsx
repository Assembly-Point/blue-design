import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CardGrid, type CardGridProps } from './CardGrid';

interface Photo {
  id: string;
  name: string;
  look?: string;
}

const photos: Photo[] = [
  { id: 'a', name: 'Parc', look: 'sky' },
  { id: 'b', name: 'Hotel', look: 'sky' },
  { id: 'c', name: 'Arena' },
];

const columns = [{ id: 'name', header: 'Name', accessor: (r: Photo) => r.name }];

function setup(extra: Partial<CardGridProps<Photo>> = {}) {
  return render(
    <CardGrid<Photo>
      id="photos"
      rows={photos}
      columns={columns}
      rowId={(r) => r.id}
      urlSync={false}
      {...extra}
    />,
  );
}

/** The result bar is the only paragraph in the grid while it has rows. */
const resultBar = (container: HTMLElement) => container.querySelector('p') as HTMLElement;
/** The group toggle and the density toggle are the two icon buttons with aria-pressed; group comes first. */
const pressedButtons = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'));

describe('CardGrid result bar', () => {
  it('shows the number of visible cards', () => {
    const { container } = setup();
    expect(resultBar(container).textContent).toMatch(/3$/);
  });

  it('shows the app text when resultLabel is given', () => {
    const { container } = setup({ resultLabel: '34 872 photos' });
    expect(resultBar(container).textContent).toBe('34 872 photos');
  });

  it('calls onToggle once when the group-similar toggle is clicked', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { container } = setup({ groupSimilar: { active: false, onToggle } });
    await user.click(pressedButtons(container)[0] as HTMLButtonElement);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

describe('CardGrid group similar', () => {
  it('puts cards with the same key under one header and hides them when it is collapsed', async () => {
    const user = userEvent.setup();
    const { container } = setup({
      groupSimilar: { active: true, onToggle: () => undefined },
      similarKey: (r) => r.look,
    });
    const header = container.querySelector<HTMLButtonElement>(
      'button[aria-expanded]',
    ) as HTMLButtonElement;
    expect(header.getAttribute('aria-expanded')).toBe('true');
    expect(header.textContent).toContain('2');
    expect(screen.getByText('Hotel')).toBeTruthy();

    await user.click(header);
    expect(header.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Hotel')).toBeNull();
    expect(screen.getByText('Arena')).toBeTruthy();
  });

  it('shows a flat grid with no header when grouping is off', () => {
    const { container } = setup({
      groupSimilar: { active: false, onToggle: () => undefined },
      similarKey: (r) => r.look,
    });
    expect(container.querySelector('button[aria-expanded]')).toBeNull();
    expect(screen.getByText('Hotel')).toBeTruthy();
  });
});

describe('CardGrid selection', () => {
  /** The cards, not the sort select's options: cards carry data-card-id. */
  const cards = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>('[data-card-id]'));
  const selectedIds = (container: HTMLElement) =>
    cards(container)
      .filter((el) => el.getAttribute('aria-selected') === 'true')
      .map((el) => el.dataset.cardId);

  it('ctrl-click adds cards to the selection, one by one', () => {
    const { container } = setup({ selectable: true });
    const [parc, hotel] = cards(container);
    fireEvent.click(parc as HTMLElement, { ctrlKey: true });
    fireEvent.click(hotel as HTMLElement, { ctrlKey: true });
    expect(selectedIds(container)).toEqual(['a', 'b']);
  });

  it('shift-click selects the range from the anchor', () => {
    const { container } = setup({ selectable: true });
    const list = cards(container);
    fireEvent.click(list[0] as HTMLElement);
    fireEvent.click(list[2] as HTMLElement, { shiftKey: true });
    expect(selectedIds(container)).toEqual(['a', 'b', 'c']);
  });

  it('Escape clears the selection', () => {
    const { container } = setup({ selectable: true });
    const list = cards(container);
    fireEvent.click(list[0] as HTMLElement, { ctrlKey: true });
    fireEvent.click(list[1] as HTMLElement, { ctrlKey: true });
    fireEvent.keyDown(list[1] as HTMLElement, { key: 'Escape' });
    expect(selectedIds(container)).toEqual([]);
  });

  it('the clear button empties the selection', () => {
    const { container } = setup({ selectable: true });
    fireEvent.click(cards(container)[0] as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: /sélection|selection/ }));
    expect(selectedIds(container)).toEqual([]);
  });
});

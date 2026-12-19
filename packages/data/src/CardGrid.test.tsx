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

/** The group header is the disclosure button; the facet "Filters" toggle is also a disclosure, so skip it. */
function groupHeader(container: HTMLElement): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')).find(
    (b) => !/^(Filtres|Filters)$/.test(b.textContent ?? ''),
  );
}

describe('CardGrid group similar', () => {
  it('puts cards with the same key under one header and hides them when it is collapsed', async () => {
    const user = userEvent.setup();
    const { container } = setup({
      groupSimilar: { active: true, onToggle: () => undefined },
      similarKey: (r) => r.look,
    });
    const header = groupHeader(container) as HTMLButtonElement;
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
    expect(groupHeader(container)).toBeUndefined();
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

describe('CardGrid open and touch', () => {
  const cards = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>('[data-card-id]'));
  const selectedIds = (container: HTMLElement) =>
    cards(container)
      .filter((el) => el.getAttribute('aria-selected') === 'true')
      .map((el) => el.dataset.cardId);

  function touchScreen(coarse: boolean) {
    window.matchMedia = vi.fn().mockImplementation((q: string) => ({
      matches: coarse && q === '(pointer: coarse)',
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  }

  it('a tap on a touch screen opens the card and selects nothing', () => {
    touchScreen(true);
    const onOpen = vi.fn();
    const { container } = setup({ selectable: true, onOpen });
    fireEvent.click(cards(container)[1] as HTMLElement);
    expect(onOpen).toHaveBeenCalledWith(photos[1]);
    expect(selectedIds(container)).toEqual([]);
  });

  it('the checkbox selects without opening', () => {
    touchScreen(true);
    const onOpen = vi.fn();
    const { container } = setup({ selectable: true, onOpen });
    // The pointer box is hidden from assistive tech (the option carries the keyboard), so find it by its marker.
    const box = container.querySelector('[data-card-id="a"] [data-select-box]');
    fireEvent.click(box as HTMLElement);
    expect(selectedIds(container)).toEqual(['a']);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('the Open shortcut on a card opens it without changing the selection', () => {
    touchScreen(false);
    const onOpen = vi.fn();
    const { container } = setup({ selectable: true, onOpen });
    const opens = container.querySelectorAll('[data-open-box]');
    fireEvent.click(opens[2] as HTMLElement);
    expect(onOpen).toHaveBeenCalledWith(photos[2]);
    expect(selectedIds(container)).toEqual([]);
  });
});

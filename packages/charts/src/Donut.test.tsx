import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Donut } from './Donut';

const data = [
  { id: 'direct', label: 'Direct', value: 50 },
  { id: 'search', label: 'Recherche', value: 30 },
  { id: 'other', label: 'Autre', value: 7 },
];

/** The legend entry (li) that holds a label; the centre text can repeat the label, so search the list only. */
const entry = (label: string) =>
  within(screen.getByRole('list')).getByText(label).closest('li') as HTMLElement;

describe('Donut linked highlight', () => {
  it('dims the other legend entries while a slice is hovered', () => {
    const { container } = render(<Donut title="Sources" data={data} />);
    const slices = container.querySelectorAll('svg[role="img"] path');
    fireEvent.pointerEnter(slices[2] as Element);
    expect(entry('Autre').dataset.dimmed).toBeUndefined();
    expect(entry('Direct').dataset.dimmed).toBe('true');
    expect(entry('Recherche').dataset.dimmed).toBe('true');
    fireEvent.pointerLeave(slices[2] as Element);
    expect(entry('Direct').dataset.dimmed).toBeUndefined();
  });

  it('dims the other slices while a legend entry is hovered, and shows its value in the centre', () => {
    const { container } = render(<Donut title="Sources" data={data} />);
    fireEvent.pointerEnter(entry('Recherche'));
    const slices = container.querySelectorAll('svg[role="img"] path');
    expect(slices[1]?.getAttribute('opacity')).toBe('1');
    expect(slices[0]?.getAttribute('opacity')).not.toBe('1');
    expect(slices[2]?.getAttribute('opacity')).not.toBe('1');
    expect(container.querySelector('svg[role="img"]')?.textContent).toContain('30');
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LabelPreview } from './LabelPreview';

describe('LabelPreview', () => {
  it('draws the given lines at the printed size', () => {
    render(<LabelPreview lang="en" widthMm={50} heightMm={30} lines={['Shelf A', 'Bin 12']} />);
    const paper = screen.getByTestId('label-paper');
    expect(paper.textContent).toBe('Shelf A\nBin 12');
    expect(paper.style.width).toBe('50mm');
    expect(paper.style.height).toBe('30mm');
    expect(screen.getByText('50 × 30 mm')).toBeTruthy();
  });

  it('shows the empty state and keeps Print off when there is no text', () => {
    render(
      <LabelPreview
        lang="fr"
        widthMm={50}
        heightMm={30}
        lines={['  ']}
        onPrint={() => undefined}
      />,
    );
    expect(screen.getByRole('status').textContent).toBe('Aucun texte à imprimer pour le moment');
    expect((screen.getByRole('button', { name: 'Imprimer' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it('sends the print request once when there is text', () => {
    const onPrint = vi.fn();
    render(
      <LabelPreview lang="en" widthMm={50} heightMm={30} lines={['Bin 12']} onPrint={onPrint} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(onPrint).toHaveBeenCalledTimes(1);
  });

  it('says it is printing and stays off while a job runs', () => {
    render(
      <LabelPreview
        lang="en"
        widthMm={50}
        heightMm={30}
        lines={['Bin 12']}
        printing
        onPrint={() => undefined}
      />,
    );
    expect((screen.getByRole('button', { name: 'Printing…' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});

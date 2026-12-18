import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ganttStressTasks } from './demos/ganttStress';
import { Gantt } from './Gantt';

const labels = { title: 'Timeline', empty: 'Empty' };

function renderedIndexes(container: HTMLElement): number[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-gantt-row]')).map((el) =>
    Number(el.dataset.ganttIndex),
  );
}

describe('Gantt row window with 500 tasks', () => {
  it('draws only the rows near the viewport, not all 510', () => {
    const { container } = render(<Gantt tasks={ganttStressTasks()} labels={labels} />);
    const drawn = renderedIndexes(container);
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.length).toBeLessThan(60);
    expect(drawn[0]).toBe(0);
    expect(container.querySelector('[data-gantt-index="400"]')).toBeNull();
  });

  it('keeps the row count at 510 through spacers, so the scrollbar spans every row', () => {
    const { container } = render(<Gantt tasks={ganttStressTasks()} labels={labels} />);
    const spacers = Array.from(container.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));
    const bottom = spacers.reduce((sum, el) => sum + (Number.parseFloat(el.style.height) || 0), 0);
    expect(bottom).toBeGreaterThan(400 * 36);
  });

  it('tells assistive tech the full grid size and the position of each drawn row', () => {
    const { container } = render(<Gantt tasks={ganttStressTasks()} labels={labels} />);
    const grid = container.querySelector('[role="grid"]');
    // 500 tasks plus 10 section headers: the count covers every row, not just the drawn window.
    expect(grid?.getAttribute('aria-rowcount')).toBe('510');
    const rows = Array.from(container.querySelectorAll<HTMLElement>('[role="row"]'));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const index = (row.querySelector<HTMLElement>('[data-gantt-index]') ?? row).dataset
        .ganttIndex;
      expect(row.getAttribute('aria-rowindex')).toBe(String(Number(index) + 1));
    }
  });

  it('moves focus down to a row that is not drawn yet, and draws it', () => {
    const { container } = render(<Gantt tasks={ganttStressTasks()} labels={labels} />);
    const last = Math.max(...renderedIndexes(container));
    const from = container.querySelector<HTMLElement>(
      `[data-gantt-index="${last}"] [data-gantt-part="title"]`,
    );
    expect(from).toBeTruthy();
    from?.focus();
    fireEvent.keyDown(from as HTMLElement, { key: 'ArrowDown' });
    const next = container.querySelector(`[data-gantt-index="${last + 1}"]`);
    expect(next).toBeTruthy();
    expect(
      document.activeElement?.closest('[data-gantt-row]')?.getAttribute('data-gantt-index'),
    ).toBe(String(last + 1));
  });
});

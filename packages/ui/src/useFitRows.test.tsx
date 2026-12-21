import { render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useFitRows } from './useFitRows';

function Card({ rows, after }: { rows: number; after?: (root: HTMLElement) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useFitRows(ref, '.row', [rows], after);
  return (
    <div ref={ref} data-testid="card">
      {Array.from({ length: rows }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed test rows
        <div className="row" key={i} />
      ))}
    </div>
  );
}

describe('useFitRows', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const index = this.classList.contains('row')
        ? Array.from(this.parentElement?.children ?? []).indexOf(this)
        : -1;
      return index < 0
        ? ({ top: 0, bottom: 100, height: 100 } as DOMRect)
        : ({ top: index * 40, bottom: index * 40 + 40, height: 40 } as DOMRect);
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('hides the rows that would be cut off and keeps the ones that fit', () => {
    const { container } = render(<Card rows={5} />);
    const rows = Array.from(container.querySelectorAll<HTMLElement>('.row'));
    expect(rows.map((row) => row.hidden)).toEqual([false, false, true, true, true]);
  });

  it('always keeps the first row, even when it does not fit', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('row')
        ? ({ top: 0, bottom: 400, height: 400 } as DOMRect)
        : ({ top: 0, bottom: 10, height: 10 } as DOMRect);
    });
    const { container } = render(<Card rows={2} />);
    const rows = Array.from(container.querySelectorAll<HTMLElement>('.row'));
    expect(rows.map((row) => row.hidden)).toEqual([false, true]);
  });

  it('calls after() once the rows are settled', () => {
    const after = vi.fn();
    const { getByTestId } = render(<Card rows={3} after={after} />);
    expect(after).toHaveBeenCalledWith(getByTestId('card'));
  });
});

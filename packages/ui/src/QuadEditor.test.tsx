import { I18nProvider } from '@blue-design/i18n/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { type ReactNode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { QuadEditor } from './QuadEditor';
import { defaultQuad, type Quad } from './quad-model';

const wrap = (node: ReactNode, locale: 'fr' | 'en' = 'en') => (
  <I18nProvider initialLocale={locale} persist={false}>
    {node}
  </I18nProvider>
);

function Harness({ start, onChange }: { start: Quad; onChange?: (q: Quad) => void }) {
  const [quad, setQuad] = useState(start);
  return (
    <QuadEditor
      width={400}
      height={300}
      value={quad}
      grid={8}
      onChange={(q) => {
        setQuad(q);
        onChange?.(q);
      }}
    />
  );
}

describe('QuadEditor', () => {
  const start = defaultQuad(400, 300, 0.25);

  it('names the four corners and their position for assistive tech, in both languages', () => {
    const { unmount } = render(wrap(<Harness start={start} />));
    const topLeft = screen.getByRole('button', { name: 'Top left corner' });
    expect(topLeft.getAttribute('aria-describedby')).toBeTruthy();
    expect(
      document.getElementById(topLeft.getAttribute('aria-describedby') ?? '')?.textContent,
    ).toBe('x 100, y 75');
    expect(screen.getAllByRole('button')).toHaveLength(4);
    unmount();
    render(wrap(<Harness start={start} />, 'fr'));
    expect(screen.getByRole('button', { name: 'Coin inférieur droit' })).toBeTruthy();
  });

  it('moves a corner with the arrow keys, ten times as far with Shift', () => {
    const seen: Quad[] = [];
    render(wrap(<Harness start={start} onChange={(q) => seen.push(q)} />));
    const corner = screen.getByRole('button', { name: 'Top right corner' });
    fireEvent.keyDown(corner, { key: 'ArrowRight' });
    expect(seen.at(-1)?.[1]).toEqual({ x: 301, y: 75 });
    fireEvent.keyDown(corner, { key: 'ArrowDown', shiftKey: true });
    expect(seen.at(-1)?.[1]).toEqual({ x: 301, y: 85 });
  });

  it('keeps the corner inside the picture and ignores other keys', () => {
    const onChange = vi.fn();
    const edge = defaultQuad(400, 300, 0);
    render(wrap(<QuadEditor width={400} height={300} value={edge} onChange={onChange} />));
    const corner = screen.getByRole('button', { name: 'Bottom right corner' });
    fireEvent.keyDown(corner, { key: 'ArrowRight' });
    expect(onChange.mock.calls[0]?.[0][2]).toEqual({ x: 400, y: 300 });
    onChange.mockClear();
    fireEvent.keyDown(corner, { key: 'a' });
    fireEvent.keyDown(corner, { key: 'ArrowLeft', ctrlKey: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('says why a shape cannot be used, and draws no grid for it', () => {
    const bowTie: Quad = [
      { x: 0, y: 0 },
      { x: 400, y: 300 },
      { x: 400, y: 0 },
      { x: 0, y: 300 },
    ];
    const { container } = render(wrap(<Harness start={bowTie} />));
    expect(screen.getByRole('status').textContent).toContain('sides cross');
    expect(container.querySelectorAll('svg line')).toHaveLength(0);
    expect(container.querySelector('svg polygon')?.getAttribute('stroke-dasharray')).toBeTruthy();
  });

  it('draws the perspective grid for a valid shape and stays quiet', () => {
    const { container } = render(wrap(<Harness start={start} />));
    expect(container.querySelectorAll('svg line')).toHaveLength(18);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('does nothing when disabled', () => {
    const onChange = vi.fn();
    render(
      wrap(<QuadEditor width={400} height={300} value={start} onChange={onChange} disabled />),
    );
    const corner = screen.getByRole('button', { name: 'Top left corner' });
    fireEvent.keyDown(corner, { key: 'ArrowRight' });
    expect(onChange).not.toHaveBeenCalled();
    expect((corner as HTMLButtonElement).disabled).toBe(true);
  });
});

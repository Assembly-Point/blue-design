import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BoardItem } from './board-model';
import { Calendar } from './Calendar';

const items: BoardItem[] = [{ id: 'a', title: 'Semis', date: '2026-12-01' }];
const cell = (iso: string) => {
  const el = document.querySelector<HTMLElement>(`[data-date="${iso}"]`);
  if (!el) throw new Error(`no day ${iso}`);
  return el;
};
const chip = () => screen.getByRole('button', { name: 'Semis' });

// jsdom has no layout, so the day under the pointer is faked with elementFromPoint.
const hitDay = (iso: string) => {
  Object.defineProperty(document, 'elementFromPoint', {
    value: () => cell(iso),
    configurable: true,
  });
};

afterEach(() => {
  Reflect.deleteProperty(document, 'elementFromPoint');
});

describe('Calendar chips', () => {
  it('shows the full event title as a tooltip', () => {
    render(<Calendar items={items} initial="2026-12-01" />);
    expect(chip().getAttribute('title')).toBe('Semis');
  });
});

describe('Calendar moves', () => {
  it('Alt+ArrowRight moves the focused item one day later', () => {
    const onMove = vi.fn();
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.keyDown(chip(), { key: 'ArrowRight', altKey: true });
    expect(onMove).toHaveBeenCalledWith('a', '2026-12-02');
  });

  it('Alt+ArrowDown moves the item of the focused day one week later', () => {
    const onMove = vi.fn();
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.keyDown(cell('2026-12-01'), { key: 'ArrowDown', altKey: true });
    expect(onMove).toHaveBeenCalledWith('a', '2026-12-08');
  });

  it('a plain arrow still moves focus without moving the item', () => {
    const onMove = vi.fn();
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.keyDown(chip(), { key: 'ArrowRight' });
    expect(onMove).not.toHaveBeenCalled();
  });

  it('a pointer drag onto another day reports the new day', () => {
    const onMove = vi.fn();
    hitDay('2026-12-03');
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.pointerDown(chip(), { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    expect(cell('2026-12-03').className).toContain('bg-acc/20');
    fireEvent.pointerUp(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    expect(onMove).toHaveBeenCalledWith('a', '2026-12-03');
  });

  it('Escape during a drag cancels it, so nothing moves', () => {
    const onMove = vi.fn();
    hitDay('2026-12-03');
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.pointerDown(chip(), { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerUp(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    expect(onMove).not.toHaveBeenCalled();
  });

  it('a touch that moves before the long press is a scroll: nothing moves', () => {
    vi.useFakeTimers();
    const onMove = vi.fn();
    hitDay('2026-12-03');
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.pointerDown(chip(), {
      button: 0,
      pointerId: 1,
      pointerType: 'touch',
      clientX: 10,
      clientY: 10,
    });
    fireEvent.pointerMove(chip(), { pointerId: 1, clientX: 10, clientY: 60 });
    act(() => vi.advanceTimersByTime(400));
    fireEvent.pointerMove(chip(), { pointerId: 1, clientX: 80, clientY: 60 });
    fireEvent.pointerUp(chip(), { pointerId: 1, clientX: 80, clientY: 60 });
    expect(onMove).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('a touch held for the long press arms the drag and drops on another day', () => {
    vi.useFakeTimers();
    const onMove = vi.fn();
    hitDay('2026-12-03');
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.pointerDown(chip(), {
      button: 0,
      pointerId: 1,
      pointerType: 'touch',
      clientX: 10,
      clientY: 10,
    });
    act(() => vi.advanceTimersByTime(350));
    fireEvent.pointerMove(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    fireEvent.pointerUp(chip(), { pointerId: 1, clientX: 80, clientY: 10 });
    expect(onMove).toHaveBeenCalledWith('a', '2026-12-03');
    vi.useRealTimers();
  });

  it('the page keeps scrolling under a touch until the drag is armed', () => {
    vi.useFakeTimers();
    const onMove = vi.fn();
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.pointerDown(chip(), {
      button: 0,
      pointerId: 1,
      pointerType: 'touch',
      clientX: 10,
      clientY: 10,
    });
    const before = fireEvent.touchMove(window, { cancelable: true });
    act(() => vi.advanceTimersByTime(350));
    const after = fireEvent.touchMove(window, { cancelable: true });
    expect(before).toBe(true);
    expect(after).toBe(false);
    vi.useRealTimers();
  });

  it('a click without a drag still opens the item', () => {
    const onMove = vi.fn();
    const onSelectItem = vi.fn();
    render(
      <Calendar items={items} initial="2026-12-01" onMove={onMove} onSelectItem={onSelectItem} />,
    );
    fireEvent.pointerDown(chip(), { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerUp(chip(), { pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.click(chip());
    expect(onSelectItem).toHaveBeenCalledWith('a');
    expect(onMove).not.toHaveBeenCalled();
  });

  it('Undo moves the item back to its first day in one step', () => {
    const onMove = vi.fn();
    render(<Calendar items={items} initial="2026-12-01" onMove={onMove} />);
    fireEvent.keyDown(chip(), { key: 'ArrowRight', altKey: true });
    fireEvent.click(screen.getByRole('button', { name: /Annuler le déplacement/ }));
    expect(onMove).toHaveBeenLastCalledWith('a', '2026-12-01');
    expect(onMove).toHaveBeenCalledTimes(2);
  });

  it('without onMove nothing can be moved', () => {
    render(<Calendar items={items} initial="2026-12-01" />);
    fireEvent.keyDown(chip(), { key: 'ArrowRight', altKey: true });
    expect(screen.queryByRole('button', { name: /Annuler le déplacement/ })).toBeNull();
  });
});

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Tooltip } from './Tooltip';

const demo = () => (
  <div>
    <Tooltip content="Copy the link">
      <button type="button">Copy</button>
    </Tooltip>
    <button type="button">Other</button>
  </div>
);

describe('Tooltip (keyboard)', () => {
  it('shows on keyboard focus with role tooltip linked by aria-describedby', async () => {
    const user = userEvent.setup();
    render(demo());
    const button = screen.getByRole('button', { name: 'Copy' });
    expect(button.getAttribute('aria-describedby')).toBeNull();
    await user.tab();
    const tip = screen.getByRole('tooltip');
    expect(tip.textContent).toBe('Copy the link');
    expect(button.getAttribute('aria-describedby')).toBe(tip.id);
  });

  it('hides on Escape without moving focus', async () => {
    const user = userEvent.setup();
    render(demo());
    await user.tab();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy' }));
  });

  it('hides on blur', async () => {
    const user = userEvent.setup();
    render(demo());
    await user.tab();
    await user.tab();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('Tooltip (pointer)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // The "recently shown" memory is shared by the page; jump past it so each test starts cold.
    vi.setSystemTime(Date.now() + 60_000);
  });
  afterEach(() => vi.useRealTimers());

  const hover = () =>
    fireEvent.pointerEnter(screen.getByRole('button', { name: 'Copy' }), { pointerType: 'mouse' });

  it('shows after the hover delay, not before', () => {
    render(demo());
    hover();
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => vi.advanceTimersByTime(450));
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  it('stays open while the pointer moves onto the tooltip, and closes after it leaves', () => {
    render(demo());
    hover();
    act(() => vi.advanceTimersByTime(450));
    fireEvent.pointerLeave(screen.getByRole('button', { name: 'Copy' }));
    fireEvent.pointerEnter(screen.getByRole('tooltip'));
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    fireEvent.pointerLeave(screen.getByRole('tooltip'));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('appears at once when another tooltip was just shown', () => {
    render(demo());
    hover();
    act(() => vi.advanceTimersByTime(450));
    fireEvent.pointerLeave(screen.getByRole('button', { name: 'Copy' }));
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole('tooltip')).toBeNull();
    hover();
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  it('does not show for touch', () => {
    render(demo());
    fireEvent.pointerEnter(screen.getByRole('button', { name: 'Copy' }), { pointerType: 'touch' });
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

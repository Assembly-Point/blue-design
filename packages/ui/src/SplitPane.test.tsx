import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SplitPane } from './SplitPane';

const setup = (props: Partial<React.ComponentProps<typeof SplitPane>> = {}) => {
  render(
    <SplitPane id="t" start="left" end="right" defaultSize={50} min={20} max={80} {...props} />,
  );
  return screen.getByRole('separator');
};
const now = (el: HTMLElement) => Number(el.getAttribute('aria-valuenow'));

describe('SplitPane', () => {
  it('resizes with the arrow keys, bigger steps with Shift, and clamps at the limits', async () => {
    const user = userEvent.setup();
    const bar = setup();
    bar.focus();
    expect(now(bar)).toBe(50);
    await user.keyboard('{ArrowRight}');
    expect(now(bar)).toBe(52);
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(now(bar)).toBe(42);
    await user.keyboard('{End}');
    expect(now(bar)).toBe(80);
    await user.keyboard('{ArrowRight}');
    expect(now(bar)).toBe(80);
    await user.keyboard('{Home}');
    expect(now(bar)).toBe(20);
  });

  it('double-click puts the divider back to its default', async () => {
    const user = userEvent.setup();
    const bar = setup();
    bar.focus();
    await user.keyboard('{End}');
    fireEvent.doubleClick(bar);
    expect(now(bar)).toBe(50);
  });

  it('is reachable by keyboard and described to assistive tech', () => {
    const bar = setup();
    expect(bar.tabIndex).toBe(0);
    expect(bar.getAttribute('aria-valuemin')).toBe('20');
    expect(bar.getAttribute('aria-valuemax')).toBe('80');
  });

  it('stacks the panes when vertical: up and down arrows resize, and the divider is horizontal', async () => {
    const user = userEvent.setup();
    const bar = setup({ direction: 'vertical' });
    bar.focus();
    expect(bar.getAttribute('aria-orientation')).toBe('horizontal');
    await user.keyboard('{ArrowDown}');
    expect(now(bar)).toBe(52);
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(now(bar)).toBe(48);
  });
});

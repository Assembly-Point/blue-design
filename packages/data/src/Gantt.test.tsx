import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Gantt } from './Gantt';
import type { GanttTask } from './gantt-model';

const labels = { title: 'Timeline', empty: 'Empty' };
const tasks: GanttTask[] = [
  { id: 'a', title: 'Design', start: '2026-01-05', end: '2026-01-09', progress: 0.5 },
  { id: 'b', title: 'Build', start: '2026-01-08', end: '2026-01-20' },
];

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('Gantt zoom', () => {
  it('restores the zoom from the URL and writes it back on change', async () => {
    window.history.replaceState(null, '', '/?zoom=month');
    render(<Gantt tasks={tasks} labels={labels} />);
    const pressed = screen.getByRole('button', { pressed: true });
    await userEvent.click(pressed.parentElement!.firstElementChild as HTMLElement);
    expect(new URL(window.location.href).searchParams.get('zoom')).toBe('day');
  });

  it('steps the zoom with ctrl plus wheel', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const scroller = document.querySelector('.overflow-x-auto') as HTMLElement;
    fireEvent.wheel(scroller, { ctrlKey: true, deltaY: -100 });
    expect(new URL(window.location.href).searchParams.get('zoom')).toBe('day');
  });
});

describe('Gantt bars', () => {
  it('selects the task when its bar is clicked', async () => {
    const onSelectTask = vi.fn();
    render(<Gantt tasks={tasks} labels={labels} onSelectTask={onSelectTask} />);
    await userEvent.click(screen.getByRole('button', { name: /^Design, / }));
    expect(onSelectTask).toHaveBeenCalledWith('a');
  });

  it('shows the title, dates and percent in the tooltip', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const tip = screen.getAllByRole('tooltip').find((el) => el.textContent?.includes('Design'));
    expect(tip?.textContent).toContain('2026-01-05 / 2026-01-09');
    expect(tip?.textContent).toContain('50%');
  });
});

describe('Gantt editing', () => {
  afterEach(() => vi.restoreAllMocks());

  it('moves a focused bar one day right with the arrow key', () => {
    const onChangeTask = vi.fn();
    render(<Gantt tasks={tasks} labels={labels} onChangeTask={onChangeTask} />);
    const bar = screen.getByRole('button', { name: /^Design, / });
    fireEvent.keyDown(bar, { key: 'ArrowRight' });
    expect(onChangeTask).toHaveBeenCalledTimes(1);
    expect(onChangeTask.mock.calls[0]?.[0]).toMatchObject({
      id: 'a',
      start: '2026-01-06',
      end: '2026-01-10',
    });
  });

  it('resizes the end with Shift plus arrow', () => {
    const onChangeTask = vi.fn();
    render(<Gantt tasks={tasks} labels={labels} onChangeTask={onChangeTask} />);
    fireEvent.keyDown(screen.getByRole('button', { name: /^Design, / }), {
      key: 'ArrowRight',
      shiftKey: true,
    });
    expect(onChangeTask.mock.calls[0]?.[0]).toMatchObject({
      id: 'a',
      start: '2026-01-05',
      end: '2026-01-10',
    });
  });

  it('shows the empty label when there are no tasks', () => {
    render(<Gantt tasks={[]} labels={labels} />);
    expect(screen.getByText('Empty')).toBeTruthy();
  });
});

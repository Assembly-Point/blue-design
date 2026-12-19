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

describe('Gantt task labels', () => {
  it('wrap instead of cropping, so a short name like Design is never cut off', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const label = screen.getByRole('button', { name: 'Design' });
    expect(label.className).toContain('break-words');
    expect(label.className).not.toContain('truncate');
  });
});

describe('Gantt occupancy strip', () => {
  it('is hidden by default', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    expect(screen.queryByRole('img', { name: /2026-01-08/ })).toBeNull();
  });

  it('summarises the peak and its day when enabled', () => {
    render(<Gantt tasks={tasks} labels={labels} showOccupancy />);
    // The two bars overlap on 2026-01-08 and 2026-01-09, so the peak is 2, first on the 8th.
    const strip = screen.getByRole('img', { name: /2.*2026-01-08/ });
    expect(strip).toBeTruthy();
  });
});

describe('Gantt zoom', () => {
  it('restores the zoom from the URL and writes it back on change', async () => {
    window.history.replaceState(null, '', '/?zoom=month');
    render(<Gantt tasks={tasks} labels={labels} />);
    const pressed = screen.getByRole('button', { pressed: true });
    await userEvent.click(pressed.parentElement?.firstElementChild as HTMLElement);
    expect(new URL(window.location.href).searchParams.get('zoom')).toBe('day');
  });

  it('steps the zoom with ctrl plus wheel', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const scroller = document.querySelector('.overflow-x-auto') as HTMLElement;
    fireEvent.wheel(scroller, { ctrlKey: true, deltaY: -100 });
    expect(new URL(window.location.href).searchParams.get('zoom')).toBe('day');
  });

  it('leaves a plain wheel to the page scroll, so it is not prevented', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const scroller = document.querySelector('.overflow-x-auto') as HTMLElement;
    const handled = fireEvent.wheel(scroller, { deltaY: 100 });
    expect(handled).toBe(true);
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

describe('Gantt phone layout', () => {
  /** Fakes the scroller's measured sizes, so the narrow or wide layout is chosen as in a browser. */
  function setLayout(sizes: { client: number; scroll?: number }) {
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => sizes.client,
    });
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get: () => sizes.scroll ?? sizes.client,
    });
  }

  afterEach(() => {
    // Removing the fakes restores the jsdom values inherited from Element.
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth');
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollWidth');
  });

  it('puts each title above its bar when the chart is narrow', () => {
    setLayout({ client: 390 });
    render(<Gantt tasks={tasks} labels={labels} />);
    const title = screen.getByRole('button', { name: 'Design' });
    const bar = screen.getByRole('button', { name: /^Design, / });
    expect(title.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(title.closest('[data-gantt-row]')?.className).toContain('flex-col');
  });

  it('keeps the title in a sticky label column when the chart is wide', () => {
    setLayout({ client: 1000 });
    render(<Gantt tasks={tasks} labels={labels} />);
    const title = screen.getByRole('button', { name: 'Design' });
    expect(title.className).toContain('sticky');
    expect(title.style.width).toBe('180px');
  });

  it('shows the end fade while columns are hidden to the right, and the start fade once scrolled', () => {
    setLayout({ client: 390, scroll: 1000 });
    render(<Gantt tasks={tasks} labels={labels} />);
    const scroller = document.querySelector('.overflow-x-auto') as HTMLElement;
    expect(document.querySelector('[data-cue="end"]')).not.toBeNull();
    expect(document.querySelector('[data-cue="start"]')).toBeNull();
    scroller.scrollLeft = 700;
    fireEvent.scroll(scroller);
    expect(document.querySelector('[data-cue="start"]')).not.toBeNull();
    expect(document.querySelector('[data-cue="end"]')).toBeNull();
  });

  it('drops the end fade when the content narrows without a scroll event', () => {
    setLayout({ client: 390, scroll: 1000 });
    const { rerender } = render(<Gantt tasks={tasks} labels={labels} />);
    expect(document.querySelector('[data-cue="end"]')).not.toBeNull();
    setLayout({ client: 390, scroll: 390 });
    rerender(<Gantt tasks={tasks} labels={labels} />);
    expect(document.querySelector('[data-cue="end"]')).toBeNull();
  });
});

describe('Gantt sections, sort and filter', () => {
  const sectioned: GanttTask[] = [
    { id: 'a', title: 'Plan', start: '2026-01-05', section: 'Launch' },
    { id: 'b', title: 'Copy', start: '2026-01-06', section: 'Launch', parent: 'a' },
  ];

  it('folds a section with a click and reopens it with ArrowRight', () => {
    render(<Gantt tasks={sectioned} labels={labels} />);
    const header = screen.getByRole('button', { name: /Launch/ });
    expect(header.getAttribute('aria-expanded')).toBe('true');
    screen.getByRole('button', { name: 'Copy' });

    fireEvent.click(header);
    expect(header.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull();

    fireEvent.keyDown(header, { key: 'ArrowRight' });
    expect(header.getAttribute('aria-expanded')).toBe('true');
  });

  it('collapses an open section with ArrowLeft', () => {
    render(<Gantt tasks={sectioned} labels={labels} />);
    const header = screen.getByRole('button', { name: /Launch/ });
    fireEvent.keyDown(header, { key: 'ArrowLeft' });
    expect(header.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps a parent visible when a subtask matches the search', () => {
    render(<Gantt tasks={sectioned} labels={labels} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'copy' } });
    screen.getByRole('button', { name: 'Plan' });
    screen.getByRole('button', { name: 'Copy' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'nothing' } });
    expect(screen.queryByRole('button', { name: 'Plan' })).toBeNull();
  });
});

describe('Gantt keyboard rows', () => {
  it('moves focus down and back up to the bar of the neighbouring row', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const design = screen.getByRole('button', { name: /^Design, / });
    design.focus();
    fireEvent.keyDown(design, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /^Build, / }));
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(design);
  });

  it('keeps focus on the title column when moving between rows', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const title = screen.getByRole('button', { name: 'Design' });
    title.focus();
    fireEvent.keyDown(title, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Build' }));
  });

  it('stays on the first row when ArrowUp has nowhere to go', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    const design = screen.getByRole('button', { name: /^Design, / });
    design.focus();
    fireEvent.keyDown(design, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(design);
  });
});

describe('Gantt stage segments', () => {
  const staged: GanttTask[] = [
    {
      id: 's',
      title: 'Harvest',
      start: '2026-01-05',
      end: '2026-01-08',
      segments: [
        { title: 'Pick', start: '2026-01-05', end: '2026-01-05' },
        { title: 'Wash', start: '2026-01-06', end: '2026-01-08', tone: 'ok' },
      ],
    },
  ];

  it('gives each stage a share of the bar equal to its share of the days', () => {
    render(<Gantt tasks={staged} labels={labels} />);
    const pick = screen.getAllByTitle('Pick')[0];
    const wash = screen.getAllByTitle('Wash')[0];
    expect(pick?.style.width).toBe('25%');
    expect(pick?.style.left).toBe('0%');
    expect(wash?.style.width).toBe('75%');
    expect(wash?.style.left).toBe('25%');
  });

  it('lists each stage in a legend under the chart', () => {
    render(<Gantt tasks={staged} labels={{ ...labels, legend: 'Stages' }} />);
    const legend = screen.getByRole('list', { name: 'Stages' });
    expect(legend.textContent).toContain('Pick');
    expect(legend.textContent).toContain('Wash');
  });

  it('shows no legend when no task has stages', () => {
    render(<Gantt tasks={tasks} labels={labels} />);
    expect(screen.queryByRole('list', { name: 'Stages' })).toBeNull();
  });
});

describe('Gantt section folding', () => {
  const grouped: GanttTask[] = [
    {
      id: 'a',
      title: 'Design',
      start: '2026-01-05',
      end: '2026-01-09',
      progress: 0.5,
      section: 'Cuisine',
    },
    { id: 'b', title: 'Build', start: '2026-01-08', end: '2026-01-20', section: 'Salon' },
  ];

  it('folds a section, hides its rows and keeps the fold in the URL', async () => {
    render(<Gantt tasks={grouped} labels={labels} />);
    const header = screen.getByRole('button', { name: /Cuisine/ });
    expect(header.getAttribute('aria-expanded')).toBe('true');
    await userEvent.click(header);
    expect(header.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('button', { name: 'Design' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Build' })).toBeTruthy();
    expect(new URL(window.location.href).searchParams.get('collapsed')).toBe('Cuisine');
  });

  it('restores a folded section from the URL', () => {
    window.history.replaceState(null, '', '/?collapsed=Cuisine');
    render(<Gantt tasks={grouped} labels={labels} />);
    expect(screen.getByRole('button', { name: /Cuisine/ }).getAttribute('aria-expanded')).toBe(
      'false',
    );
    expect(screen.queryByRole('button', { name: 'Design' })).toBeNull();
  });
});

describe('Gantt live window', () => {
  it('reveals a finished row through the show-more control', () => {
    const live: GanttTask[] = [
      { id: 'old', title: 'Old', start: '2020-01-01', end: '2020-01-05', progress: 1 },
      { id: 'now', title: 'Now', start: '2020-01-01', end: '2999-01-01' },
    ];
    render(<Gantt tasks={live} labels={labels} finishedLimit={0} />);
    expect(screen.queryByRole('button', { name: 'Old' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Afficher 1 de plus' }));
    expect(screen.getByRole('button', { name: 'Old' })).toBeTruthy();
  });
});

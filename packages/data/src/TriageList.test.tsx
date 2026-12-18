import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { groupRows, TriageList } from './TriageList';

interface Job {
  id: string;
  cause: string;
}
const jobs: Job[] = [
  { id: 'r1', cause: 'timeout' },
  { id: 'r2', cause: 'timeout' },
  { id: 'r3', cause: 'quota' },
  { id: 'r4', cause: 'quota' },
  { id: 'r5', cause: 'timeout' },
];

const options = () => screen.getAllByRole('option');
const picked = () =>
  options()
    .filter((o) => o.getAttribute('aria-selected') === 'true')
    .map((o) => o.textContent);

function setup(extra: Partial<Parameters<typeof TriageList<Job>>[0]> = {}) {
  render(
    <TriageList<Job>
      id="jobs"
      rows={jobs}
      rowId={(j) => j.id}
      groupOf={(j) => j.cause}
      groupLabel={(k) => k}
      title={(j) => j.id}
      {...extra}
    />,
  );
}

describe('groupRows', () => {
  it('groups by key in order of first appearance and keeps source order inside a group', () => {
    const groups = groupRows(jobs, (j) => j.cause);
    expect(groups.map((g) => g.key)).toEqual(['timeout', 'quota']);
    expect(groups[0]?.items.map((j) => j.id)).toEqual(['r1', 'r2', 'r5']);
    expect(groups[1]?.items.map((j) => j.id)).toEqual(['r3', 'r4']);
  });
});

describe('TriageList selection', () => {
  it('selects the display-order range on shift-click', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(options()[0] as HTMLElement);
    await user.keyboard('{Shift>}');
    await user.click(options()[3] as HTMLElement);
    await user.keyboard('{/Shift}');
    expect(picked()).toEqual(['r1', 'r2', 'r5', 'r3']);
  });

  it('select-all selects every visible row and a second press clears it', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { pressed: false }));
    expect(picked()).toHaveLength(jobs.length);
    await user.click(screen.getByRole('button', { pressed: true }));
    expect(picked()).toHaveLength(0);
  });

  it('a group action receives only that group rows', async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    setup({ groupAction: { id: 'retry', label: 'Retry', icon: null, onRun } });
    await user.click(screen.getAllByRole('button', { name: 'Retry' })[1] as HTMLElement);
    expect(onRun.mock.calls[0]?.[0].map((j: Job) => j.id)).toEqual(['r3', 'r4']);
  });
});

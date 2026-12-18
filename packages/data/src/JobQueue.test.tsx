import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { JobQueue, type JobQueueProps } from './JobQueue';

const baseProps: Omit<JobQueueProps, 'paused' | 'onPause' | 'onResume'> = {
  items: [{ id: 'j1', title: 'Resize images', status: 'running', progress: 0.5 }],
  onChange: () => undefined,
  onStop: () => undefined,
  onRetry: () => undefined,
};

describe('JobQueue pause and resume toggle', () => {
  it('keeps one button and the same size across the two states', () => {
    const onPause = vi.fn();
    const onResume = vi.fn();
    const { rerender } = render(
      <JobQueue {...baseProps} paused={false} onPause={onPause} onResume={onResume} />,
    );
    const toggle = screen.getByRole('button', { name: /pause/i });
    expect(toggle.querySelector('.inline-grid')).not.toBeNull();

    fireEvent.click(toggle);
    expect(onPause).toHaveBeenCalledTimes(1);

    rerender(<JobQueue {...baseProps} paused onPause={onPause} onResume={onResume} />);
    const resume = screen.getByRole('button', { name: /resume|reprendre/i });
    expect(resume).toBe(toggle);

    fireEvent.click(resume);
    expect(onResume).toHaveBeenCalledTimes(1);
  });

  it('hides the inactive label from screen readers and from the visible layout', () => {
    render(<JobQueue {...baseProps} paused onPause={() => undefined} onResume={() => undefined} />);
    const hidden = screen
      .getByRole('button', { name: /resume|reprendre/i })
      .querySelectorAll('.invisible[aria-hidden="true"]');
    expect(hidden).toHaveLength(1);
    expect(hidden[0]?.textContent).toMatch(/pause/i);
  });
});

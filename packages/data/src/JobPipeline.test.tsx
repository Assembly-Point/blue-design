import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { JobPipeline, type JobPipelineProps } from './JobPipeline';
import type { PipelineJob, RunState } from './pipeline-model';

const jobs: PipelineJob[] = [
  {
    id: 'j1',
    title: 'IMG_0001',
    stages: [
      { id: 's1', label: 'Import', state: 'done' },
      { id: 's2', label: 'Resize', state: 'running' },
      { id: 's3', label: 'Tag', state: 'queued' },
      { id: 's4', label: 'Export', state: 'failed' },
    ],
  },
];

// The catalog defaults to French, so the names match either language.
const names = {
  pause: /pause/i,
  resume: /resume|reprendre/i,
  stop: /stop|arrêter/i,
};

function renderPipeline(run: RunState, overrides: Partial<JobPipelineProps> = {}) {
  const handlers = { onPause: vi.fn(), onResume: vi.fn(), onStop: vi.fn() };
  render(<JobPipeline jobs={jobs} run={run} {...handlers} {...overrides} />);
  return handlers;
}

function button(name: RegExp) {
  return screen.getByRole('button', { name }) as HTMLButtonElement;
}

describe('JobPipeline', () => {
  it('names the state of every stage segment in text', () => {
    renderPipeline('running');
    expect(screen.getByRole('listitem', { name: /Import/ }).textContent).toMatch(
      /Import.*(Réussie|Done)/,
    );
    expect(screen.getByRole('listitem', { name: /Resize/ }).textContent).toMatch(
      /Resize.*(En cours|Running)/,
    );
    expect(screen.getByRole('listitem', { name: /Tag/ }).textContent).toMatch(
      /Tag.*(En file|Queued)/,
    );
    expect(screen.getByRole('listitem', { name: /Export/ }).textContent).toMatch(
      /Export.*(Échec|Failed)/,
    );
  });

  it('disables Resume while running and enables Pause', () => {
    renderPipeline('running');
    expect(button(names.resume).disabled).toBe(true);
    expect(button(names.pause).disabled).toBe(false);
  });

  it('disables every run control once stopped', () => {
    renderPipeline('stopped');
    for (const name of [names.pause, names.resume, names.stop]) {
      expect(button(name).disabled).toBe(true);
    }
  });

  it('shows the rate under the stages when the app gives one', () => {
    renderPipeline('running', { ratePerMinute: 1.5 });
    expect(screen.getByText(/photos par minute\D*1,5/i)).toBeTruthy();
  });

  it('shows no rate line when the app gives none', () => {
    renderPipeline('running');
    expect(screen.queryByText(/photos par minute/i)).toBeNull();
  });

  it('calls the matching handler for an enabled control only', () => {
    const handlers = renderPipeline('paused');
    fireEvent.click(button(names.resume));
    fireEvent.click(button(names.stop));
    expect(handlers.onResume).toHaveBeenCalledTimes(1);
    expect(handlers.onStop).toHaveBeenCalledTimes(1);
    expect(handlers.onPause).not.toHaveBeenCalled();
  });
});

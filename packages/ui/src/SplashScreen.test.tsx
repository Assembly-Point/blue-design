import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SplashScreen } from './SplashScreen';

const steps = [
  { id: 'load', label: 'Loading booklets', state: 'done' as const },
  { id: 'fonts', label: 'Preparing fonts', state: 'running' as const },
  { id: 'sync', label: 'Syncing', state: 'pending' as const },
];

describe('SplashScreen', () => {
  it('lists each step in order with its state', () => {
    const { container } = render(
      <SplashScreen title="CARD STUDIO" status="Opening" steps={steps} />,
    );
    const items = Array.from(container.querySelectorAll('li'));
    expect(items.map((li) => li.textContent)).toEqual([
      'Loading booklets',
      'Preparing fonts',
      'Syncing',
    ]);
    expect(items.map((li) => li.dataset.state)).toEqual(['done', 'running', 'pending']);
  });

  it('reports a known progress value to assistive technology', () => {
    render(<SplashScreen title="CARD STUDIO" status="Opening" progress={40} />);
    const bar = screen.getByRole('progressbar', { name: 'Opening' });
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
  });

  it('leaves the value out for an indeterminate bar', () => {
    render(<SplashScreen title="CARD STUDIO" status="Opening" />);
    const bar = screen.getByRole('progressbar', { name: 'Opening' });
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
  });

  it('calls onRetry from the slow-start hint', () => {
    const onRetry = vi.fn();
    render(
      <SplashScreen
        title="CARD STUDIO"
        status="Opening"
        slowLabel="Taking longer than usual."
        retryLabel="Retry"
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows no hint without a retry action', () => {
    render(
      <SplashScreen title="CARD STUDIO" status="Opening" slowLabel="Taking longer than usual." />,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});

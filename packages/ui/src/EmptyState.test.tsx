import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('runs the action when its button is pressed', () => {
    const onClick = vi.fn();
    render(<EmptyState title="No rules yet." action={{ label: 'New rule', onClick }} />);
    expect(screen.getByText('No rules yet.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'New rule' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows the title alone when there is no action', () => {
    render(<EmptyState title="Nothing here." />);
    expect(screen.getByText('Nothing here.')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

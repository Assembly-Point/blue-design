import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PerfTable } from './PerfTable';

describe('PerfTable', () => {
  it('shows the value of a bar while it is pointed at', () => {
    render(<PerfTable rows={[{ label: 'FPS', value: 70, max: 120, text: '70 fps' }]} />);
    const bar = screen.getByRole('img', { name: 'FPS: 70 fps' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.pointerEnter(bar);
    expect(screen.getByRole('tooltip').textContent).toBe('FPS: 70 fps');
    fireEvent.pointerLeave(bar);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

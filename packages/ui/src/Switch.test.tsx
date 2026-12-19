import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from './Switch';

describe('Switch', () => {
  it('exposes its label as the accessible name and reports its state', () => {
    render(<Switch checked={false} onChange={() => {}} label="Dark mode" />);
    const sw = screen.getByRole('switch', { name: 'Dark mode' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
  });

  it('reports the opposite of its current value when clicked', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="Sound" />);
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('turns off when already on', () => {
    const onChange = vi.fn();
    render(<Switch checked onChange={onChange} label="Sound" />);
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('does not change when disabled', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} disabled onChange={onChange} label="Sound" />);
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('lets the caller cancel the toggle by calling preventDefault in onClick', () => {
    const onChange = vi.fn();
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(<Switch checked={false} onChange={onChange} onClick={onClick} label="Sound" />);
    fireEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });
});

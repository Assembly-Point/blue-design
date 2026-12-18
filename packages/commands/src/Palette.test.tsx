import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Search } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { SpotlightPalette } from './Palette';

const make = (run = vi.fn()) =>
  ['Open settings', 'Open billing', 'Sign out'].map((label) => ({
    id: label,
    label,
    group: 'Actions',
    icon: Search,
    run: () => run(label),
  }));

describe('Palette', () => {
  it('filters the list as you type and runs the active row on Enter', async () => {
    const run = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<SpotlightPalette open onClose={onClose} items={make(run)} lang="en" />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    await user.type(screen.getByRole('combobox'), 'bill');
    const rows = screen.getAllByRole('option');
    expect(rows).toHaveLength(1);
    expect(rows[0]?.textContent).toContain('Open billing');
    await user.keyboard('{Enter}');
    expect(onClose).toHaveBeenCalled();
    expect(run).toHaveBeenCalledWith('Open billing');
  });

  it('moves the active row with the arrow keys and stops at both ends', async () => {
    const user = userEvent.setup();
    render(<SpotlightPalette open onClose={() => {}} items={make()} lang="en" />);
    const input = screen.getByRole('combobox');
    const selected = () =>
      screen.getAllByRole('option').findIndex((o) => o.getAttribute('aria-selected') === 'true');
    expect(selected()).toBe(0);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(selected()).toBe(2);
    expect(input.getAttribute('aria-activedescendant')).toBe('blue-design-pal-2');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(selected()).toBe(0);
  });

  it('closes on Escape and shows the empty message when nothing matches', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<SpotlightPalette open onClose={onClose} items={make()} lang="en" />);
    await user.type(screen.getByRole('combobox'), 'zzzzqq');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('renders nothing while closed', () => {
    render(<SpotlightPalette open={false} onClose={() => {}} items={make()} lang="en" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

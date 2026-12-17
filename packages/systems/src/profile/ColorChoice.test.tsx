import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { updateProfile } from './model';
import { ProfileCard } from './Profile';

const profile = { name: 'Ada Lovelace', color: '#2f81f7' };

describe('avatar colour choice', () => {
  it('reports the chosen colour through onEdit', () => {
    const onEdit = vi.fn(() => true);
    render(<ProfileCard profile={profile} onEdit={onEdit} lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: 'Teal' }));
    expect(onEdit).toHaveBeenCalledWith({ color: '#0b6b4c' });
  });

  it('marks the current colour as pressed', () => {
    render(<ProfileCard profile={profile} onEdit={() => true} lang="en" />);
    expect(screen.getByRole('button', { name: 'Blue' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Red' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('keeps the old colour when the model rejects a bad hex value', () => {
    const r = updateProfile({ profile, preferences: {} as never }, { color: 'red' });
    expect(r.ok).toBe(false);
    expect(r.data.profile.color).toBe('#2f81f7');
  });

  it('shows no colour choice without onEdit', () => {
    render(<ProfileCard profile={profile} lang="en" />);
    expect(screen.queryByRole('group', { name: 'Avatar colour' })).toBeNull();
  });
});

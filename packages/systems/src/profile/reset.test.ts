import { describe, expect, it } from 'vitest';
import { defaultPreferences, type ProfileData, resetPreferences, updatePreferences } from './model';

const start: ProfileData = {
  profile: { name: 'Ada Lovelace', color: '#112233' },
  preferences: { ...defaultPreferences, language: 'en', theme: 'dark', density: 'compact' },
};

describe('resetPreferences', () => {
  it('puts every preference back to its default', () => {
    const out = resetPreferences(start);
    expect(out.preferences).toEqual(defaultPreferences);
  });

  it('keeps the name and colour', () => {
    const out = resetPreferences(start);
    expect(out.profile).toEqual(start.profile);
  });

  it('does not change the input object', () => {
    const before = JSON.stringify(start);
    resetPreferences(start);
    expect(JSON.stringify(start)).toBe(before);
  });

  it('is the same as updating each preference to its default', () => {
    const viaUpdate = updatePreferences(start, defaultPreferences);
    expect(resetPreferences(start).preferences).toEqual(viaUpdate.preferences);
  });
});

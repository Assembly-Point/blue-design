import { describe, expect, it } from 'vitest';
import {
  defaultPreferences,
  initials,
  loadProfile,
  parsePreferences,
  saveProfile,
  updatePreferences,
  updateProfile,
} from './model';

const mem = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};
const base = {
  profile: { name: 'Ada Lovelace', color: '#2f81f7' },
  preferences: defaultPreferences,
};

describe('profile model', () => {
  it('derives initials', () => {
    expect(initials('Ada Lovelace')).toBe('AL');
    expect(initials('  prince ')).toBe('P');
    expect(initials('')).toBe('?');
  });
  it('repairs bad stored preferences field by field', () => {
    expect(parsePreferences({ language: 'de', theme: 'dark', reduceMotion: 'yes' })).toEqual({
      ...defaultPreferences,
      theme: 'dark',
    });
  });
  it('rejects an invalid profile edit and keeps the old one', () => {
    const r = updateProfile(base, { name: '   ' });
    expect(r.ok).toBe(false);
    expect(r.data.profile.name).toBe('Ada Lovelace');
    expect(updateProfile(base, { email: 'x@y.co' }).ok).toBe(true);
  });
  it('round-trips through storage and survives corrupt data', () => {
    const s = mem();
    saveProfile(s, updatePreferences(base, { language: 'en' }));
    expect(loadProfile(s, base.profile).preferences.language).toBe('en');
    s.setItem('apds:profile', '{broken');
    expect(loadProfile(s, base.profile)).toEqual(base);
  });
});

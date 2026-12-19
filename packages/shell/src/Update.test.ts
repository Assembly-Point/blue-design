import { describe, expect, it } from 'vitest';
import { describeUpdate } from './Update';
import { readVersionFile } from './version';

const now = Date.parse('2026-12-19T15:00:00Z');

describe('readVersionFile', () => {
  it('reads what the build writes: sha, built, notes and French notes', () => {
    const info = readVersionFile({
      sha: 'a1b2c3d',
      built: '2026-12-19T12:00:00.000Z',
      notes: ['One'],
      notesFr: ['Un'],
    });
    expect(info).toEqual({
      version: 'a1b2c3d',
      builtAt: '2026-12-19T12:00:00.000Z',
      notes: ['One'],
      notesFr: ['Un'],
      changelogUrl: undefined,
    });
  });

  it('prefers an explicit version and returns null without any id', () => {
    expect(readVersionFile({ version: '1.2.0', sha: 'abc' })?.version).toBe('1.2.0');
    expect(readVersionFile({ built: 'x' })).toBeNull();
  });
});

describe('describeUpdate', () => {
  const info = {
    version: 'a1b2c3d',
    builtAt: '2026-12-19T12:00:00Z',
    notes: ['One', 'Two', 'Three', 'Four'],
    notesFr: ['Un', 'Deux', 'Trois', 'Quatre'],
  };

  it('says how long ago and lists at most three notes in the page language', () => {
    expect(describeUpdate(info, now, 'en')).toEqual({
      ago: '3 hours ago',
      version: 'a1b2c3d',
      notes: ['One', 'Two', 'Three'],
    });
    expect(describeUpdate(info, now, 'fr').notes).toEqual(['Un', 'Deux', 'Trois']);
    expect(describeUpdate(info, now, 'fr').ago).toBe('il y a 3 heures');
  });

  it('falls back to English notes, and to no time when the build time is unknown', () => {
    const bare = describeUpdate({ version: 'x', notes: ['One'] }, now, 'fr');
    expect(bare).toEqual({ ago: null, version: 'x', notes: ['One'] });
  });
});

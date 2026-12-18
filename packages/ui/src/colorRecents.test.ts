import { memoryAdapter, setDefaultAdapter } from '@blue-design/core/storage';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadRecentColours,
  RECENT_COLOUR_LIMIT,
  recordRecentColour,
  saveRecentColours,
} from './colorRecents';

describe('recordRecentColour', () => {
  it('puts the newest colour first and drops an older copy', () => {
    const list = recordRecentColour(['#111111', '#222222'], '#222222');
    expect(list).toEqual(['#222222', '#111111']);
  });

  it('keeps at most eight colours, dropping the oldest', () => {
    let list: string[] = [];
    for (let i = 0; i < 10; i++) {
      list = recordRecentColour(list, `#0000${i.toString(16).padStart(2, '0')}`);
    }
    expect(list).toHaveLength(RECENT_COLOUR_LIMIT);
    expect(list[0]).toBe('#000009');
    expect(list).not.toContain('#000000');
  });

  it('treats different spellings of one colour as the same colour', () => {
    expect(recordRecentColour(['#aabbcc'], '#ABC')).toEqual(['#aabbcc']);
  });

  it('ignores text that is not a colour', () => {
    expect(recordRecentColour(['#111111'], 'blue')).toEqual(['#111111']);
  });
});

describe('saved recent colours', () => {
  beforeEach(() => {
    setDefaultAdapter(memoryAdapter());
  });

  it('comes back for the same picker id, after a reload', () => {
    saveRecentColours('text-colour', ['#7cf2c4', '#ff2e88']);
    expect(loadRecentColours('text-colour')).toEqual(['#7cf2c4', '#ff2e88']);
  });

  it('keeps each picker id apart', () => {
    saveRecentColours('text-colour', ['#7cf2c4']);
    expect(loadRecentColours('pane-colour')).toEqual([]);
  });

  it('drops stored values that are not colours', () => {
    saveRecentColours('mixed', ['#7cf2c4', 'nope' as string, '#ff2e88']);
    expect(loadRecentColours('mixed')).toEqual(['#7cf2c4', '#ff2e88']);
  });
});

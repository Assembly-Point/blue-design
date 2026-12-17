import { describe, expect, it } from 'vitest';
import { fuzzyMatch, fuzzySearch } from './fuzzy';

describe('fuzzyMatch', () => {
  it('matches a subsequence and reports positions', () => {
    expect(fuzzyMatch('btn', 'Button')?.indices).toEqual([0, 2, 5]);
  });
  it('rejects text that lacks the letters in order', () => {
    expect(fuzzyMatch('xyz', 'Button')).toBeNull();
    expect(fuzzyMatch('nb', 'Button')).toBeNull();
  });
  it('ignores case, spaces and accents', () => {
    expect(fuzzyMatch('ecran', 'Écran principal')).not.toBeNull();
    expect(fuzzyMatch('DIA LOG', 'dialog')).not.toBeNull();
  });
  it('empty query matches everything with score 0', () => {
    expect(fuzzyMatch('', 'anything')).toEqual({ score: 0, indices: [] });
  });
});

describe('fuzzySearch', () => {
  const names = ['Toast notification', 'Button', 'Dropdown menu', 'Command palette', 'Input field'];
  it('ranks word starts and runs above scattered hits', () => {
    const r = fuzzySearch(names, 'comm', (s) => s).map((x) => x.item);
    expect(r[0]).toBe('Command palette');
  });
  it('finds across words by initials', () => {
    expect(fuzzySearch(names, 'dm', (s) => s)[0]?.item).toBe('Dropdown menu');
  });
  it('drops non matches', () => {
    expect(fuzzySearch(names, 'zzz', (s) => s)).toEqual([]);
  });
});

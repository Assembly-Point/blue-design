import { describe, expect, it } from 'vitest';
import { editDistance, fold, fuzzyMatch, highlightRuns, rank } from './fuzzy';

describe('fuzzy', () => {
  it('folds accents keeping length', () => {
    expect(fold('Éléphant')).toBe('elephant');
    expect(fold('Çà').length).toBe(2);
  });
  it('matches without accents both ways', () => {
    expect(fuzzyMatch('ecole', 'École')).not.toBeNull();
    expect(fuzzyMatch('École', 'ecole')).not.toBeNull();
  });
  it('computes transposition as one edit', () => {
    expect(editDistance('palette', 'paltete')).toBe(1);
    expect(editDistance('abc', 'abd')).toBe(1);
  });
  it('tolerates a typo in longer words only', () => {
    expect(fuzzyMatch('setings', 'Open settings')).not.toBeNull();
    expect(fuzzyMatch('sttings', 'Open settings')).not.toBeNull();
    expect(fuzzyMatch('xyz', 'Open settings')).toBeNull();
  });
  it('requires every token', () => {
    expect(fuzzyMatch('open set', 'Open settings')).not.toBeNull();
    expect(fuzzyMatch('open zzz', 'Open settings')).toBeNull();
  });
  it('ranks exact > prefix > substring', () => {
    const r = rank(['xxsave', 'save as', 'save'], 'save', (s) => s);
    expect(r.map((x) => x.item)).toEqual(['save', 'save as', 'xxsave']);
  });
  it('falls back to keywords and keeps order on empty query', () => {
    const items = [
      { l: 'Trash', k: ['delete'] },
      { l: 'Other', k: [] as string[] },
    ];
    const byKeyword = rank(
      items,
      'delete',
      (i) => i.l,
      (i) => i.k,
    );
    expect(byKeyword.map((x) => x.item.l)).toEqual(['Trash']);
    expect(rank(items, '', (i) => i.l).map((x) => x.item.l)).toEqual(['Trash', 'Other']);
  });
  it('forgives several typos in one query, including short tokens', () => {
    expect(fuzzyMatch('Togg lwe dark mdoe', 'Toggle dark mode')).not.toBeNull();
    expect(fuzzyMatch('Togg lwe dark mdoe', 'Open the command palette')).toBeNull();
  });
  it('returns highlight indices and runs', () => {
    const m = fuzzyMatch('set', 'Open settings');
    expect(m?.indices).toEqual([5, 6, 7]);
    expect(highlightRuns('Open settings', m?.indices ?? [])).toEqual([
      ['Open ', false],
      ['set', true],
      ['tings', false],
    ]);
  });
});

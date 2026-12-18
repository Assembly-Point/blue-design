import { describe, expect, it } from 'vitest';
import { openFollowUps, parseRetro, repeatedFriction } from './retro-lib.mjs';

const doc = (retro) => `# T\n\n## Files touched\n\n- a\n\n## Retro\n${retro}\n`;

describe('parseRetro', () => {
  it('splits every field of the Retro line', () => {
    const r = parseRetro(
      doc(
        'Duration: ~20 min; Verified how: vitest; Wasted time on: quoting; Faster next time: script it; Perfect? no; Follow-up: node card.',
      ),
    );
    expect(r).toMatchObject({
      Duration: '~20 min',
      'Verified how': 'vitest',
      'Wasted time on': 'quoting',
      'Faster next time': 'script it',
      'Perfect?': 'no',
      'Follow-up': 'node card.',
    });
  });

  it('returns null without a Retro section', () => {
    expect(parseRetro('# T\n\n## Asked\nx\n')).toBeNull();
  });
});

describe('repeatedFriction', () => {
  it('keeps words found in two different handoffs only', () => {
    const retros = [
      { file: 'a.md', retro: { 'Wasted time on': 'PowerShell quoting' } },
      { file: 'b.md', retro: { 'Wasted time on': 'quoting selectors' } },
      { file: 'c.md', retro: { 'Wasted time on': 'nothing' } },
    ];
    expect(repeatedFriction(retros)).toEqual([{ word: 'quoting', files: ['a.md', 'b.md'] }]);
  });
});

describe('openFollowUps', () => {
  it('lists only imperfect retros that name a follow-up', () => {
    const retros = [
      { file: 'a.md', retro: { 'Perfect?': 'no', 'Follow-up': 'fix X' } },
      { file: 'b.md', retro: { 'Perfect?': 'yes', 'Follow-up': 'none' } },
      { file: 'c.md', retro: { 'Perfect?': 'no', 'Follow-up': '' } },
    ];
    expect(openFollowUps(retros)).toEqual([{ file: 'a.md', followUp: 'fix X' }]);
  });
});

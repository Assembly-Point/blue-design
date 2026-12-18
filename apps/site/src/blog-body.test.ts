import { describe, expect, it } from 'vitest';
import { formatPostDate, groupBody } from './blog-body';

describe('formatPostDate', () => {
  it('writes the month in the reader language and keeps the day', () => {
    expect(formatPostDate('2026-11-12', 'en')).toContain('November');
    expect(formatPostDate('2026-11-12', 'en')).toContain('12');
    expect(formatPostDate('2026-11-12', 'fr')).toContain('novembre');
  });

  it('returns the text as is when it is not a date', () => {
    expect(formatPostDate('soon', 'en')).toBe('soon');
  });
});

describe('groupBody', () => {
  it('groups consecutive "- " lines into one list between paragraphs', () => {
    expect(groupBody(['Intro.', '- One', '- Two', 'Outro.'])).toEqual([
      { kind: 'p', text: 'Intro.' },
      { kind: 'ul', items: ['One', 'Two'] },
      { kind: 'p', text: 'Outro.' },
    ]);
  });

  it('keeps a dash inside a sentence as plain text', () => {
    expect(groupBody(['Two - three'])).toEqual([{ kind: 'p', text: 'Two - three' }]);
  });

  it('starts a new list after a paragraph', () => {
    const blocks = groupBody(['- A', 'Between.', '- B']);
    expect(blocks.map((b) => b.kind)).toEqual(['ul', 'p', 'ul']);
  });
});

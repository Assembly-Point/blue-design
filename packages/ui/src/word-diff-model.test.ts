import { describe, expect, it } from 'vitest';
import { diffWords, isSameText, tokenize } from './word-diff-model';

const words = (segments: { text: string; kind: string }[], kind: string) =>
  segments.filter((s) => s.kind === kind).map((s) => s.text);

describe('textDiff', () => {
  it('splits words and keeps line breaks as their own tokens', () => {
    expect(tokenize('a  b\r\nc\n\nd')).toEqual(['a', 'b', '\n', 'c', '\n', '\n', 'd']);
    expect(tokenize('')).toEqual([]);
  });

  it('flags the words that were replaced, on each side', () => {
    const d = diffWords('the council met on monday', 'the council met on tuesday');
    expect(words(d.before, 'del')).toEqual(['monday']);
    expect(words(d.after, 'add')).toEqual(['tuesday']);
    expect(d.removed).toBe(1);
    expect(d.added).toBe(1);
    expect(d.removedText).toBe('monday');
  });

  it('counts pure insertions and deletions', () => {
    const ins = diffWords('a c', 'a b c');
    expect(ins.removed).toBe(0);
    expect(words(ins.after, 'add')).toEqual(['b']);
    const del = diffWords('a b c', 'a c');
    expect(words(del.before, 'del')).toEqual(['b']);
    expect(del.added).toBe(0);
  });

  it('ignores case and surrounding punctuation unless exact is set', () => {
    expect(isSameText('Hello, world.', 'hello world')).toBe(true);
    expect(isSameText('Hello, world.', 'hello world', { exact: true })).toBe(false);
  });

  it('merges both sides into one run in reading order', () => {
    const d = diffWords('one two three', 'one 2 three');
    expect(d.merged.map((s) => `${s.kind}:${s.text}`)).toEqual([
      'same:one',
      'del:two',
      'add:2',
      'same:three',
    ]);
  });

  it('keeps layout when the texts have several lines', () => {
    const d = diffWords('line one\nline two', 'line one\nline 2');
    expect(d.before.map((s) => s.text)).toEqual(['line', 'one', '\n', 'line', 'two']);
    expect(d.removed).toBe(1);
    expect(d.added).toBe(1);
  });

  it('handles an empty side', () => {
    expect(diffWords('', 'new text').added).toBe(2);
    expect(diffWords('old text', '').removed).toBe(2);
    expect(isSameText('', '')).toBe(true);
  });
});

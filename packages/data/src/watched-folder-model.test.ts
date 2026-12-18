import { describe, expect, it } from 'vitest';
import { splitPathTail } from './watched-folder-model';

describe('splitPathTail', () => {
  it('keeps a short path whole in the tail', () => {
    expect(splitPathTail('/photos', 14)).toEqual({ head: '', tail: '/photos' });
  });

  it('splits a long path so the tail is the last characters', () => {
    const path = 'C:/Users/demersa/Pictures/Imports/2026/decembre/famille/fete';
    const { head, tail } = splitPathTail(path, 14);
    expect(tail).toBe(path.slice(-14));
    expect(tail.length).toBe(14);
    expect(path.endsWith(tail)).toBe(true);
    expect(head + tail).toBe(path);
  });
});

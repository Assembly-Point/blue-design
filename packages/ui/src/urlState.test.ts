import { describe, expect, it } from 'vitest';
import { planWrite, readParam, withParam } from './urlState';

describe('urlState', () => {
  it('reads a parameter and falls back when it is absent', () => {
    expect(readParam('?tab=occ&q=a', 'tab', 'all')).toBe('occ');
    expect(readParam('?q=a', 'tab', 'all')).toBe('all');
  });

  it('omits the default value and keeps other parameters', () => {
    expect(withParam('?tab=occ&q=a', 'tab', 'all', 'all')).toBe('?q=a');
    expect(withParam('', 'tab', 'occ', 'all')).toBe('?tab=occ');
    expect(withParam('?tab=occ', 'tab', 'all', 'all')).toBe('');
  });

  it('encodes values that need it', () => {
    expect(withParam('', 'q', 'a b&c', '')).toBe('?q=a+b%26c');
  });

  it('skips an identical URL and otherwise returns the requested mode', () => {
    expect(planWrite('/a?q=1', '/a?q=1', 'push')).toBe('skip');
    expect(planWrite('/a?q=1', '/a?q=2', 'replace')).toBe('replace');
    expect(planWrite('/a?q=1', '/a?q=2', 'push')).toBe('push');
  });
});

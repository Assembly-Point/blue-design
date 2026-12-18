import { describe, expect, it } from 'vitest';
import {
  canGoNext,
  canGoPrev,
  clampPage,
  firstPage,
  lastPage,
  nextPage,
  pageForKey,
  prevPage,
} from './pager-model';

describe('pager model', () => {
  it('keeps the page inside the document', () => {
    expect(clampPage(-3, 5)).toBe(0);
    expect(clampPage(9, 5)).toBe(4);
    expect(clampPage(2, 5)).toBe(2);
    expect(clampPage(1.7, 5)).toBe(1);
  });

  it('sits on page 0 when there are no pages', () => {
    expect(clampPage(4, 0)).toBe(0);
    expect(nextPage(0, 0)).toBe(0);
    expect(lastPage(0)).toBe(0);
  });

  it('moves one page at a time and stops at the edges', () => {
    expect(nextPage(0, 3)).toBe(1);
    expect(nextPage(2, 3)).toBe(2);
    expect(prevPage(2, 3)).toBe(1);
    expect(prevPage(0, 3)).toBe(0);
  });

  it('jumps to the first and last page', () => {
    expect(firstPage()).toBe(0);
    expect(lastPage(7)).toBe(6);
  });

  it('reports whether a move is possible', () => {
    expect(canGoPrev(0, 3)).toBe(false);
    expect(canGoPrev(1, 3)).toBe(true);
    expect(canGoNext(2, 3)).toBe(false);
    expect(canGoNext(1, 3)).toBe(true);
  });

  it('maps pager keys to the page they ask for', () => {
    expect(pageForKey('ArrowRight', 1, 4)).toBe(2);
    expect(pageForKey('ArrowLeft', 1, 4)).toBe(0);
    expect(pageForKey('Home', 2, 4)).toBe(0);
    expect(pageForKey('End', 2, 4)).toBe(3);
    expect(pageForKey('a', 2, 4)).toBeNull();
  });
});

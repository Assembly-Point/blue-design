import { describe, expect, it } from 'vitest';
import {
  clampRating,
  countFilled,
  isDirty,
  isSectionOpen,
  ratingForKey,
  setAllSections,
  stepItem,
  toggleSection,
} from './inspector-model';

describe('section open state', () => {
  it('uses the default until the user toggles a section', () => {
    expect(isSectionOpen({}, 'tags', true)).toBe(true);
    expect(isSectionOpen({}, 'tags', false)).toBe(false);
  });

  it('toggles one section and keeps the others', () => {
    const open = toggleSection({ people: true }, 'tags', false);
    expect(open).toEqual({ people: true, tags: true });
    expect(toggleSection(open, 'people', true)).toEqual({ people: false, tags: true });
  });

  it('expands and collapses every listed section', () => {
    const ids = ['description', 'tags', 'people'];
    expect(setAllSections(ids, true)).toEqual({ description: true, tags: true, people: true });
    expect(setAllSections(ids, false)).toEqual({ description: false, tags: false, people: false });
  });
});

describe('rating', () => {
  it('clamps to a whole number from 0 to 5', () => {
    expect(clampRating(7)).toBe(5);
    expect(clampRating(-2)).toBe(0);
    expect(clampRating(3.4)).toBe(3);
    expect(clampRating(Number.NaN)).toBe(0);
  });

  it('maps 1 to 5 to a rating and 0 or Delete to none', () => {
    expect(ratingForKey('4')).toBe(4);
    expect(ratingForKey('0')).toBe(0);
    expect(ratingForKey('Backspace')).toBe(0);
    expect(ratingForKey('6')).toBeNull();
    expect(ratingForKey('a')).toBeNull();
  });
});

describe('item stepping', () => {
  it('moves one item and stops at the first and last item', () => {
    expect(stepItem(1, 3, 1)).toBe(2);
    expect(stepItem(2, 3, 1)).toBe(2);
    expect(stepItem(0, 3, -1)).toBe(0);
    expect(stepItem(0, 0, 1)).toBe(0);
  });
});

describe('dirty check', () => {
  it('is false when every value matches the saved one', () => {
    expect(isDirty({ title: 'a', rating: 3 }, { title: 'a', rating: 3 })).toBe(false);
  });

  it('is true when a value changed, was added or was removed', () => {
    expect(isDirty({ title: 'a' }, { title: 'b' })).toBe(true);
    expect(isDirty({ title: 'a' }, { title: 'a', rating: 1 })).toBe(true);
    expect(isDirty({ title: 'a', rating: 1 }, { title: 'a' })).toBe(true);
  });
});

describe('section count', () => {
  it('counts only the keys that hold a value', () => {
    const values = { title: 'Plan', estimate: 0, due: '', owner: null, pinned: true };
    expect(countFilled(['title', 'estimate', 'due', 'owner', 'pinned', 'missing'], values)).toBe(3);
  });

  it('does not count an unchecked box', () => {
    expect(countFilled(['pinned'], { pinned: false })).toBe(0);
  });
});

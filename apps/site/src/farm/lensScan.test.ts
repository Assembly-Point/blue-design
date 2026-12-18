import { describe, expect, it } from 'vitest';
import { docHref, groupNames, isLensShortcut, scanDs, slugOf, totalFrames } from './lensScan';

const press = (key: string, target: unknown = {}, extra: object = {}) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  target,
  ...extra,
});

describe('slugOf and docHref', () => {
  it('lowercases and joins words with hyphens', () => {
    expect(slugOf('DataTable')).toBe('datatable');
    expect(slugOf('Side Panel')).toBe('side-panel');
    expect(slugOf(' XY--Chart ')).toBe('xy-chart');
  });
  it('points at the Components page anchor', () => {
    expect(docHref('Kanban')).toBe('/design/components#kanban');
  });
});

describe('groupNames', () => {
  it('counts repeats, ignores empties and sorts by name', () => {
    const items = groupNames(['Kanban', 'DataTable', 'Kanban', '', null, undefined, ' Alert ']);
    expect(items.map((i) => [i.name, i.count])).toEqual([
      ['Alert', 1],
      ['DataTable', 1],
      ['Kanban', 2],
    ]);
    expect(totalFrames(items)).toBe(4);
  });
});

describe('scanDs', () => {
  it('reads data-ds attributes from a root', () => {
    const names = ['Progress', 'Progress', 'Dialog'];
    const root = {
      querySelectorAll: (selector: string) =>
        selector === '[data-ds]' ? names.map((n) => ({ getAttribute: () => n })) : [],
    };
    expect(scanDs(root).map((i) => `${i.name}:${i.count}`)).toEqual(['Dialog:1', 'Progress:2']);
  });
});

describe('isLensShortcut', () => {
  it('fires on a plain x, in either case', () => {
    expect(isLensShortcut(press('x'))).toBe(true);
    expect(isLensShortcut(press('X'))).toBe(true);
  });
  it('stays quiet while typing or with a modifier', () => {
    expect(isLensShortcut(press('x', { tagName: 'INPUT' }))).toBe(false);
    expect(isLensShortcut(press('x', { tagName: 'DIV', isContentEditable: true }))).toBe(false);
    expect(isLensShortcut(press('x', {}, { ctrlKey: true }))).toBe(false);
    expect(isLensShortcut(press('x', {}, { repeat: true }))).toBe(false);
    expect(isLensShortcut(press('y'))).toBe(false);
  });
});

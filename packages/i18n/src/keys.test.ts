import { describe, expect, it } from 'vitest';
import { assertCatalog, defineMessages, keyIssues } from './messages';

const catalog = (keys: string[]) =>
  defineMessages(
    Object.fromEntries(keys.map((k) => [k, 'x'])),
    Object.fromEntries(keys.map((k) => [k, 'x'])),
  ) as ReturnType<typeof defineMessages>;

describe('keyIssues', () => {
  it('accepts PascalCase dotted paths under the root', () => {
    const m = catalog([
      'Menu.Settings.Title',
      'Menu.Settings.Description',
      'Menu.Settings.Audio.Volume.Title',
      'Menu.Settings.Audio.Sfx.Muted',
    ]);
    expect(keyIssues(m, 'Menu')).toEqual([]);
    expect(() => assertCatalog(m, 'Menu')).not.toThrow();
  });

  it('rejects lowercase, single-segment, and too-deep keys', () => {
    const m = catalog(['menu.open', 'Save', 'A.B.C.D.E.F.G']);
    expect(keyIssues(m).map((i) => i.problem)).toEqual(['bad-shape', 'bad-shape', 'bad-shape']);
  });

  it('rejects keys outside the module root', () => {
    expect(keyIssues(catalog(['Audio.Volume.Title']), 'Menu')[0]?.problem).toBe('wrong-root');
  });

  it('rejects a key that is also the parent of another', () => {
    expect(keyIssues(catalog(['Menu.Settings', 'Menu.Settings.Title']))).toEqual([
      { key: 'Menu.Settings', problem: 'leaf-and-parent', detail: 'Menu.Settings.Title' },
    ]);
  });
});

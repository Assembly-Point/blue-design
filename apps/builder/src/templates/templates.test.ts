import { beforeAll, describe, expect, it } from 'vitest';
import { registerElements } from '../elements';
import { type BNode, parseProject } from '../model';
import { getComponent } from '../registry';
import { TEMPLATES } from './index';

beforeAll(registerElements);

const all = (ns: BNode[]): BNode[] => ns.flatMap((n) => [n, ...all(n.children)]);
const build = (id: string) => {
  const tpl = TEMPLATES.find((x) => x.id === id);
  if (!tpl) throw new Error(`no template ${id}`);
  return tpl.build((key) => key);
};

describe('page templates', () => {
  it('lists a blank page first, then the code hosting, chess and card studio pages', () => {
    expect(TEMPLATES.map((t) => t.id)).toEqual(['blank', 'code-hosting', 'chess', 'card-studio']);
  });

  it('gives the card studio page one number field for each design size, in millimetres', () => {
    const fields = all(build('card-studio').root).filter((n) => n.type === 'input');
    const numbers = fields.filter((n) => n.props.type === 'number');
    expect(numbers.map((n) => n.props.name)).toEqual(['width', 'height', 'depth', 'angle']);
    expect(numbers.map((n) => n.props.placeholder)).toEqual(['105', '85', '35', '90']);
  });

  it('draws the chess board as 64 cells in an 8 by 8 grid, with 32 starting pieces', () => {
    const board = all(build('chess').root).find((n) => n.type === 'grid');
    expect(board?.props.columns).toBe(8);
    const cells = board?.children ?? [];
    expect(cells).toHaveLength(64);
    expect(cells.every((c) => c.type === 'box')).toBe(true);
    const pieces = cells.flatMap((c) => c.children.map((x) => x.props.text));
    expect(pieces).toHaveLength(32);
    expect(pieces[0]).toBe('♜');
    expect(pieces.at(-1)).toBe('♖');
  });

  for (const tpl of TEMPLATES) {
    it(`${tpl.id} is valid project data that survives a save and reload`, () => {
      const p = tpl.build((key) => key);
      const back = parseProject(JSON.stringify(p));
      expect(back.ok && back.project).toEqual(p);
    });

    it(`${tpl.id} only uses components the builder knows`, () => {
      const p = tpl.build((key) => key);
      const unknown = all(p.root)
        .map((n) => n.type)
        .filter((type) => !getComponent(type));
      expect(unknown).toEqual([]);
    });

    it(`${tpl.id} gives every node its own id`, () => {
      const ids = all(tpl.build((key) => key).root).map((n) => n.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  }

  it('builds fresh ids each time, so two pages never share nodes', () => {
    const a = all(build('code-hosting').root).map((n) => n.id);
    const b = all(build('code-hosting').root).map((n) => n.id);
    expect(a.some((id) => b.includes(id))).toBe(false);
  });

  it('puts the translated name on the page', () => {
    expect(build('code-hosting').name).toBe('Builder.Templates.CodeHosting.Name');
    expect(build('blank').name).toBe('Builder.Templates.Blank.Name');
  });

  it('fills the code hosting page with rows and a search field', () => {
    const types = all(build('code-hosting').root).map((n) => n.type);
    expect(types).toContain('input');
    expect(types.filter((t) => t === 'button').length).toBeGreaterThanOrEqual(4);
  });
});

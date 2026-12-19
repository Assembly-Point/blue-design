import { beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ELEMENTS, registerElements } from './elements';
import { exportHtml, exportJson, importJson } from './export';
import { fieldsOf } from './Inspector';
import {
  emptyProject,
  insertNode,
  makeNode,
  moveNode,
  type Project,
  pathTo,
  removeNode,
  shiftNode,
} from './model';
import { getComponent, listComponents, registerModule } from './registry';
import { insertionIndex, snapRect } from './snap';

beforeAll(registerElements);

const page = (root = [] as Project['root']): Project => ({
  ...emptyProject(),
  name: 'T & <x>',
  root,
});

describe('registry', () => {
  it('registers the 11 starter elements', () => {
    expect(ELEMENTS.map((e) => e.id)).toEqual([
      'box',
      'text',
      'button',
      'input',
      'image',
      'stack',
      'grid',
      'icon',
      'circle',
      'square',
      'triangle',
    ]);
    expect(listComponents().length).toBeGreaterThanOrEqual(8);
  });

  it('registers VariantMeta lists and ComponentDefs from package modules', () => {
    const n = registerModule('demo', {
      variants: [{ id: 'a', component: 'chip', name: 'Chip A', note: '', render: () => null }],
      nothing: 3,
    });
    expect(n).toBe(1);
    expect(getComponent('demo:chip:a')?.layer).toBe('component');
  });

  it('derives inspector fields from the Zod schema', () => {
    const f = fieldsOf(getComponent('stack') as never);
    expect(f.find((x) => x.key === 'gap')?.type).toMatchObject({ kind: 'number', min: 0, max: 64 });
    expect(f.find((x) => x.key === 'direction')?.type).toEqual({
      kind: 'enum',
      options: ['column', 'row'],
    });
    expect(f.find((x) => x.key === 'wrap')?.type.kind).toBe('boolean');
    expect(z.object({}).shape).toEqual({});
  });
});

describe('tree operations', () => {
  const a = makeNode('box');
  const b = makeNode('text');
  const c = makeNode('button');

  it('inserts, moves, shifts and removes', () => {
    let root = insertNode([], null, 0, a);
    root = insertNode(root, a.id, 0, b);
    root = insertNode(root, null, 1, c);
    expect(root[0]?.children[0]?.id).toBe(b.id);
    root = moveNode(root, c.id, a.id, 1);
    expect(root[0]?.children.map((n) => n.id)).toEqual([b.id, c.id]);
    root = shiftNode(root, c.id, -1);
    expect(root[0]?.children.map((n) => n.id)).toEqual([c.id, b.id]);
    expect(moveNode(root, a.id, b.id, 0)).toBe(root);
    expect(removeNode(root, a.id)).toEqual([]);
  });

  it('gives the path from the top of the page down to a node, for the inspector trail', () => {
    const root = insertNode(insertNode([], null, 0, a), a.id, 0, b);
    expect(pathTo(root, b.id).map((n) => n.id)).toEqual([a.id, b.id]);
    expect(pathTo(root, a.id).map((n) => n.id)).toEqual([a.id]);
    expect(pathTo(root, 'missing')).toEqual([]);
  });
});

describe('snapping', () => {
  it('snaps to a sibling edge and reports a guide', () => {
    const r = snapRect({ x: 103, y: 50, w: 40, h: 20 }, [{ x: 100, y: 0, w: 80, h: 30 }], {
      w: 1000,
    });
    expect(r.x).toBe(100);
    expect(r.guides.some((g) => g.axis === 'x' && g.at === 100)).toBe(true);
  });
  it('falls back to the 8px grid', () => {
    const r = snapRect({ x: 301, y: 203, w: 10, h: 10 }, [], { w: 1000 });
    expect(r).toMatchObject({ x: 304, y: 200 });
  });
  it('finds the insertion index', () => {
    const rs = [
      { x: 0, y: 0, w: 100, h: 20 },
      { x: 0, y: 30, w: 100, h: 20 },
    ];
    expect(insertionIndex(rs, { x: 5, y: 35 }, false)).toBe(1);
    expect(insertionIndex(rs, { x: 5, y: 90 }, false)).toBe(2);
  });
});

describe('export and import', () => {
  const btn = {
    ...makeNode('button', { label: 'Go <now>', variant: 'primary', icon: 'arrow', href: '' }),
  };
  const p = page([
    { ...makeNode('box', { as: 'section' }), children: [btn] },
    { ...makeNode('text', { text: 'Hi', as: 'h1' }), pos: { x: 8, y: 16 } },
  ]);

  it('produces a standalone page with escaped, semantic markup', () => {
    const html = exportHtml(p);
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('<title>T &amp; &lt;x&gt;</title>');
    expect(html).toContain('<section class="ap-box"');
    expect(html).toContain('<button class="ap-btn" data-variant="primary" type="button">');
    expect(html).toContain('Go &lt;now&gt;');
    expect(html).toContain('<h1 class="ap-text"');
    expect(html).toContain('class="ap-abs" style="margin:16px 0 0 8px"');
    expect(html).toContain('--ap-acc:');
    expect(html).not.toContain('<script');
  });

  it('skips hidden nodes', () => {
    expect(exportHtml(page([{ ...makeNode('text'), hidden: true }]))).not.toContain(
      'class="ap-text"',
    );
  });

  it('round-trips through JSON and rejects bad input', () => {
    const back = importJson(exportJson(p));
    expect(back.ok && back.project).toEqual(p);
    expect(importJson('{"version":2}').ok).toBe(false);
    expect(importJson('nope').ok).toBe(false);
  });
});

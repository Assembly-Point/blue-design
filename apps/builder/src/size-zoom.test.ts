import { beforeAll, describe, expect, it } from 'vitest';
import { registerElements } from './elements';
import { exportHtml, exportJson, importJson } from './export';
import { emptyProject, makeNode, moveNode } from './model';
import { useBuilder } from './store';

beforeAll(registerElements);

describe('resized blocks', () => {
  it('keeps the size through export and import, and writes it into the exported HTML', () => {
    const node = { ...makeNode('box', {}), pos: { x: 8, y: 16 }, size: { w: 200, h: 120 } };
    const project = { ...emptyProject(), root: [node] };
    expect(exportHtml(project)).toContain('margin:16px 0 0 8px;width:200px;height:120px');
    const back = importJson(exportJson(project));
    expect(back.ok && back.project.root[0]?.size).toEqual({ w: 200, h: 120 });
  });

  it('drops the size when a block moves inside a container, which sizes it', () => {
    const inner = { ...makeNode('box', {}), pos: { x: 0, y: 0 }, size: { w: 50, h: 50 } };
    const host = makeNode('stack', {});
    const moved = moveNode([host, inner], inner.id, host.id, 0);
    expect(moved[0]?.children[0]?.size).toBeUndefined();
  });

  it('setBox moves and resizes in one undo step', () => {
    const st = useBuilder.getState();
    st.load({ ...emptyProject(), root: [{ ...makeNode('box', {}), pos: { x: 0, y: 0 } }] });
    const id = useBuilder.getState().project.root[0]?.id ?? '';
    useBuilder.getState().setBox(id, { x: 24, y: 8 }, { w: 80, h: 40 });
    const n = useBuilder.getState().project.root[0];
    expect([n?.pos, n?.size]).toEqual([
      { x: 24, y: 8 },
      { w: 80, h: 40 },
    ]);
    useBuilder.getState().undo();
    expect(useBuilder.getState().project.root[0]?.size).toBeUndefined();
  });
});

describe('zoom', () => {
  it('stays between 10% and 400%', () => {
    useBuilder.getState().setZoom(99);
    expect(useBuilder.getState().zoom).toBe(4);
    useBuilder.getState().setZoom(0);
    expect(useBuilder.getState().zoom).toBe(0.1);
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { type BNode, emptyProject, makeNode, type Project } from './model';
import { useBuilder } from './store';

/** A free-placed block at (x, y) with a single child, so nesting rules can be checked. */
const block = (x: number, y: number, children: BNode[] = []): BNode => ({
  ...makeNode('text', {}),
  pos: { x, y },
  children,
});

const setPage = (root: BNode[]) => {
  const project: Project = { ...emptyProject(), root };
  useBuilder.getState().load(project);
};

const names = () => useBuilder.getState().project.root.map((n) => n.id);

describe('multi-select in the builder store', () => {
  let a: BNode;
  let b: BNode;
  let c: BNode;

  beforeEach(() => {
    a = block(0, 0);
    b = block(100, 0);
    c = block(200, 0);
    setPage([a, b, c]);
  });

  it('adds and removes blocks with toggleSelect, following the last one as primary', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(b.id);
    expect(useBuilder.getState().selection).toEqual([a.id, b.id]);
    expect(useBuilder.getState().selected).toBe(b.id);

    useBuilder.getState().toggleSelect(a.id);
    expect(useBuilder.getState().selection).toEqual([b.id]);
    expect(useBuilder.getState().selected).toBe(b.id);
  });

  it('keeps the group when a block already in it is pressed, and resets it otherwise', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(b.id);
    useBuilder.getState().select(a.id, true);
    expect(useBuilder.getState().selection).toEqual([a.id, b.id]);
    expect(useBuilder.getState().selected).toBe(a.id);

    useBuilder.getState().select(c.id, true);
    expect(useBuilder.getState().selection).toEqual([c.id]);
  });

  it('selects every block with selectAll', () => {
    useBuilder.getState().selectAll();
    expect(useBuilder.getState().selection).toEqual([a.id, b.id, c.id]);
  });

  it('deletes the whole selection in one undo step', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(c.id);
    const before = useBuilder.getState().past.length;

    useBuilder.getState().removeSelection();
    expect(names()).toEqual([b.id]);
    expect(useBuilder.getState().past.length).toBe(before + 1);
    expect(useBuilder.getState().selection).toEqual([]);
  });

  it('moves every selected free block by the same nudge in one undo step', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(b.id);
    const before = useBuilder.getState().past.length;

    useBuilder.getState().nudgeSelection(8, 0);
    const root = useBuilder.getState().project.root;
    expect(root[0]?.pos).toEqual({ x: 8, y: 0 });
    expect(root[1]?.pos).toEqual({ x: 108, y: 0 });
    expect(root[2]?.pos).toEqual({ x: 200, y: 0 });
    expect(useBuilder.getState().past.length).toBe(before + 1);
  });

  it('never nudges a block past the left or top edge', () => {
    useBuilder.getState().select(a.id);
    useBuilder.getState().nudgeSelection(-50, -50);
    expect(useBuilder.getState().project.root[0]?.pos).toEqual({ x: 0, y: 0 });
  });

  it('drags the group so the other blocks keep their offset from the primary', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(c.id);

    useBuilder.getState().moveSelection(a.id, { x: 40, y: 80 });
    const root = useBuilder.getState().project.root;
    expect(root[0]?.pos).toEqual({ x: 40, y: 80 });
    expect(root[2]?.pos).toEqual({ x: 240, y: 80 });
    expect(root[1]?.pos).toEqual({ x: 100, y: 0 });
  });

  it('duplicates each selected block and selects the copies', () => {
    const st = useBuilder.getState();
    st.select(a.id);
    st.toggleSelect(b.id);

    useBuilder.getState().duplicateSelection();
    const after = useBuilder.getState();
    expect(after.project.root).toHaveLength(5);
    expect(after.selection).toHaveLength(2);
    expect(after.selection.every((id) => ![a.id, b.id].includes(id))).toBe(true);
  });

  it('acts on a block nested inside a selected block only through its parent', () => {
    const child = block(0, 0);
    const parent = block(300, 0, [child]);
    setPage([parent]);
    const st = useBuilder.getState();
    st.select(parent.id);
    st.toggleSelect(child.id);

    useBuilder.getState().removeSelection();
    expect(useBuilder.getState().project.root).toEqual([]);
  });
});

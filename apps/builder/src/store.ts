/**
 * store.ts: the builder's central state, with undo and redo, the selection and the clipboard.
 *
 * Where it lives: apps/builder/src. Read by almost every panel through the useBuilder hook.
 * Problem: many panels change the same page (canvas drags, the inspector, the layer tree, keyboard
 * shortcuts). They need one shared truth and a safe way to step back after a mistake.
 * What it does: keeps the current Project, a past and future stack for undo and redo (up to LIMIT
 * steps), the selected node id, the device width and the clipboard. Each action (add, move,
 * duplicate, setProps...) builds the next tree with model.ts and commits it. Commits with the same
 * coalesceKey within a short time merge into one history step, so typing does not create a step
 * per letter.
 * Gotcha: call the actions, never assign to the state directly, or the history will miss the change.
 */
import { create } from 'zustand';
import { nextFreeSpot } from './layout';
import { bottomOfNode } from './measure';
import {
  type BNode,
  cloneNode,
  type Device,
  emptyProject,
  findNode,
  insertNode,
  locate,
  makeNode,
  moveNode,
  newId,
  type Pos,
  type Project,
  removeNode,
  shiftNode,
  updateNode,
} from './model';
import { getComponent, resolveProps } from './registry';

const LIMIT = 100;

const walk = (ns: BNode[]): BNode[] => ns.flatMap((n) => [n, ...walk(n.children)]);

/**
 * The blocks an action applies to: the whole selection, or the primary block alone. A block nested
 * inside another selected block rides along with its parent, so it is not acted on twice.
 */
function targets(root: BNode[], selection: string[], selected: string | null): string[] {
  const ids = selection.length ? selection : selected ? [selected] : [];
  const inside = new Set<string>();
  for (const id of ids) {
    const n = findNode(root, id);
    if (n) for (const c of walk(n.children)) inside.add(c.id);
  }
  return ids.filter((id) => !inside.has(id) && !!findNode(root, id));
}

/** Shifts the free-placed blocks among ids by dx, dy, never past the page's left or top edge. */
function offsetPos(root: BNode[], ids: string[], dx: number, dy: number): BNode[] {
  return ids.reduce(
    (r, id) =>
      updateNode(r, id, (n) =>
        n.pos ? { ...n, pos: { x: Math.max(0, n.pos.x + dx), y: Math.max(0, n.pos.y + dy) } } : n,
      ),
    root,
  );
}

interface State {
  project: Project;
  past: Project[];
  future: Project[];
  /** The primary block (the one the inspector edits). */
  selected: string | null;
  /** Every selected block, the primary included; empty when nothing is selected. */
  selection: string[];
  device: Device;
  clipboard: BNode | null;
  saved: 'idle' | 'saving' | 'saved' | 'error';
  /** A short message for the toast under the canvas (what just happened). */
  notice: string | null;
  lastCoalesce: { key: string; at: number } | null;

  commit: (next: Project, coalesceKey?: string) => void;
  undo: () => void;
  redo: () => void;
  /** Selects one block. With keep, a block already in the selection keeps the whole group. */
  select: (id: string | null, keep?: boolean) => void;
  /** Shift or Ctrl click: adds the block to the selection, or removes it when it is already there. */
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  removeSelection: () => void;
  duplicateSelection: () => void;
  nudgeSelection: (dx: number, dy: number) => void;
  /** Drags the selection so that the primary block lands on pos; the others keep their offset. */
  moveSelection: (primaryId: string, pos: Pos) => void;
  setDevice: (d: Device) => void;
  load: (p: Project, resetHistory?: boolean) => void;
  setSaved: (s: State['saved']) => void;

  add: (type: string, parentId?: string | null, index?: number, pos?: Pos) => string | null;
  remove: (id: string) => void;
  duplicate: (id: string) => void;
  copy: (id: string) => void;
  cut: (id: string) => void;
  say: (msg: string | null) => void;
  paste: () => void;
  move: (id: string, parentId: string | null, index: number, pos?: Pos) => void;
  shift: (id: string, delta: number) => void;
  nudge: (id: string, dx: number, dy: number) => void;
  setProps: (id: string, patch: Record<string, unknown>) => void;
  patchNode: (id: string, patch: Partial<Pick<BNode, 'name' | 'hidden' | 'locked'>>) => void;
  setPos: (id: string, pos: Pos | undefined) => void;
  /** Moves and resizes a free block in one history step (drag on a resize handle). */
  setBox: (id: string, pos: Pos, size: { w?: number; h?: number } | undefined) => void;
  zoom: number;
  setZoom: (z: number) => void;
  wrapInStack: (id: string) => void;
  meta: (patch: Partial<Pick<Project, 'name' | 'theme' | 'skin'>>) => void;
}

export const useBuilder = create<State>()((set, get) => {
  const edit = (fn: (root: BNode[]) => BNode[], key?: string) => {
    const p = get().project;
    get().commit({ ...p, root: fn(p.root) }, key);
  };

  return {
    project: emptyProject(),
    past: [],
    future: [],
    selected: null,
    selection: [],
    device: 'desktop',
    clipboard: null,
    saved: 'idle',
    notice: null,
    lastCoalesce: null,

    commit: (next, coalesceKey) => {
      const { project, past, lastCoalesce } = get();
      const now = Date.now();
      const merge = coalesceKey && lastCoalesce?.key === coalesceKey && now - lastCoalesce.at < 900;
      set({
        project: next,
        past: merge ? past : [...past, project].slice(-LIMIT),
        future: [],
        lastCoalesce: coalesceKey ? { key: coalesceKey, at: now } : null,
      });
    },
    undo: () => {
      const { past, project, future } = get();
      const prev = past.at(-1);
      if (!prev) return;
      set({
        project: prev,
        past: past.slice(0, -1),
        future: [project, ...future],
        lastCoalesce: null,
      });
    },
    redo: () => {
      const { past, project, future } = get();
      const next = future[0];
      if (!next) return;
      set({ project: next, past: [...past, project], future: future.slice(1), lastCoalesce: null });
    },
    select: (selected, keep = false) =>
      set(
        keep && selected && get().selection.includes(selected)
          ? { selected }
          : { selected, selection: selected ? [selected] : [] },
      ),
    toggleSelect: (id) => {
      const cur = get().selection;
      if (cur.includes(id)) {
        const next = cur.filter((x) => x !== id);
        set({ selection: next, selected: next.at(-1) ?? null });
      } else set({ selection: [...cur, id], selected: id });
    },
    selectAll: () => {
      const ids = walk(get().project.root).map((n) => n.id);
      set({ selection: ids, selected: ids[0] ?? null });
    },
    removeSelection: () => {
      const { project, selection, selected } = get();
      const ids = targets(project.root, selection, selected);
      if (!ids.length) return;
      edit((root) => ids.reduce((r, id) => removeNode(r, id), root));
      set({ selected: null, selection: [] });
      if (ids.length > 1) get().say(`Removed ${ids.length} blocks`);
    },
    duplicateSelection: () => {
      const { project, selection, selected } = get();
      let root = project.root;
      const copies: string[] = [];
      for (const id of targets(project.root, selection, selected)) {
        const loc = locate(root, id);
        if (!loc) continue;
        const copy = cloneNode(loc.node);
        if (copy.pos) copy.pos = { x: copy.pos.x + 16, y: copy.pos.y + 16 };
        root = insertNode(root, loc.parent?.id ?? null, loc.index + 1, copy);
        copies.push(copy.id);
      }
      if (!copies.length) return;
      get().commit({ ...project, root });
      set({ selected: copies.at(-1) ?? null, selection: copies });
    },
    nudgeSelection: (dx, dy) => {
      const { project, selection, selected } = get();
      const ids = targets(project.root, selection, selected);
      if (!ids.length) return;
      edit((root) => offsetPos(root, ids, dx, dy), `nudge:${ids.join(',')}`);
    },
    moveSelection: (primaryId, pos) => {
      const { project, selection, selected } = get();
      const primary = findNode(project.root, primaryId);
      if (!primary?.pos) return;
      const ids = targets(project.root, selection, selected);
      const dx = pos.x - primary.pos.x;
      const dy = pos.y - primary.pos.y;
      edit((root) => offsetPos(root, ids, dx, dy), `group:${ids.join(',')}`);
    },
    setDevice: (device) => set({ device }),
    load: (project, resetHistory = true) =>
      set({
        project,
        selected: null,
        selection: [],
        ...(resetHistory ? { past: [], future: [], lastCoalesce: null } : {}),
      }),
    setSaved: (saved) => set({ saved }),

    add: (type, parentId = null, index = Number.MAX_SAFE_INTEGER, pos) => {
      const def = getComponent(type);
      if (!def) return null;
      // A drop on a non-container lands in its parent instead.
      const target = parentId ? findNode(get().project.root, parentId) : undefined;
      let into = parentId;
      let at = index;
      if (target && !getComponent(target.type)?.container) {
        const loc = locate(get().project.root, target.id);
        into = loc?.parent?.id ?? null;
        at = (loc?.index ?? 0) + 1;
      }
      // A click with no spot goes under the lowest block, so new blocks never pile up on each other.
      const zoom = get().zoom;
      const spot = pos ?? nextFreeSpot(get().project.root, (n) => bottomOfNode(n, zoom));
      const node = {
        ...makeNode(type, { ...def.defaults }),
        pos: into === null ? spot : undefined,
      };
      if (!node.pos) delete node.pos;
      edit((root) => insertNode(root, into, at, node));
      set({ selected: node.id });
      const parent = into ? findNode(get().project.root, into) : null;
      get().say(
        `Added ${def.name} ${parent ? `inside ${parent.name || getComponent(parent.type)?.name}` : 'to the page'}`,
      );
      return node.id;
    },
    say: (notice) => set({ notice }),
    cut: (id) => {
      const node = findNode(get().project.root, id);
      if (!node) return;
      set({ clipboard: cloneNode(node) });
      get().remove(id);
      get().say(`Cut ${node.name || getComponent(node.type)?.name || node.type}`);
    },
    remove: (id) => {
      edit((root) => removeNode(root, id));
      if (get().selected === id) set({ selected: null });
      set({ selection: get().selection.filter((x) => x !== id) });
    },
    duplicate: (id) => {
      const loc = locate(get().project.root, id);
      if (!loc) return;
      const copy = cloneNode(loc.node);
      if (copy.pos) copy.pos = { x: copy.pos.x + 16, y: copy.pos.y + 16 };
      edit((root) => insertNode(root, loc.parent?.id ?? null, loc.index + 1, copy));
      set({ selected: copy.id });
    },
    copy: (id) => {
      const n = findNode(get().project.root, id);
      if (n) {
        set({ clipboard: n });
        get().say(`Copied ${n.name || getComponent(n.type)?.name || n.type}`);
      }
    },
    paste: () => {
      const { clipboard, selected, project } = get();
      if (!clipboard) return;
      const copy = cloneNode(clipboard);
      const sel = selected ? locate(project.root, selected) : undefined;
      const parentId =
        sel && getComponent(sel.node.type)?.container ? sel.node.id : (sel?.parent?.id ?? null);
      if (parentId === null && copy.pos) copy.pos = { x: copy.pos.x + 16, y: copy.pos.y + 16 };
      if (parentId !== null) delete copy.pos;
      edit((root) => insertNode(root, parentId, Number.MAX_SAFE_INTEGER, copy));
      set({ selected: copy.id });
      get().say('Pasted');
    },
    move: (id, parentId, index, pos) => edit((root) => moveNode(root, id, parentId, index, pos)),
    shift: (id, delta) => edit((root) => shiftNode(root, id, delta)),
    nudge: (id, dx, dy) =>
      edit(
        (root) =>
          updateNode(root, id, (n) =>
            n.pos
              ? { ...n, pos: { x: Math.max(0, n.pos.x + dx), y: Math.max(0, n.pos.y + dy) } }
              : n,
          ),
        `nudge:${id}`,
      ),
    setProps: (id, patch) =>
      edit(
        (root) => updateNode(root, id, (n) => ({ ...n, props: { ...n.props, ...patch } })),
        `props:${id}:${Object.keys(patch).join(',')}`,
      ),
    patchNode: (id, patch) => edit((root) => updateNode(root, id, (n) => ({ ...n, ...patch }))),
    zoom: 1,
    setZoom: (z) => set({ zoom: Math.min(4, Math.max(0.1, Math.round(z * 1000) / 1000)) }),
    setBox: (id, pos, size) =>
      edit(
        (root) =>
          updateNode(root, id, (n) => {
            const next = { ...n, pos, size };
            if (!size) delete next.size;
            return next;
          }),
        `box:${id}`,
      ),
    setPos: (id, pos) =>
      edit(
        (root) =>
          updateNode(root, id, (n) => {
            const next = { ...n, pos };
            if (!pos) delete next.pos;
            return next;
          }),
        `pos:${id}`,
      ),
    wrapInStack: (id) => {
      const stack = getComponent('stack');
      const loc = locate(get().project.root, id);
      if (!stack || !loc) return;
      const wrapper: BNode = {
        ...makeNode('stack', resolveProps(stack, {})),
        pos: loc.node.pos,
        children: [{ ...loc.node, pos: undefined }],
      };
      if (!wrapper.pos) delete wrapper.pos;
      edit((root) => insertNode(removeNode(root, id), loc.parent?.id ?? null, loc.index, wrapper));
      set({ selected: wrapper.id });
    },
    meta: (patch) => get().commit({ ...get().project, ...patch }, `meta:${Object.keys(patch)}`),
  };
});

export { newId };

/**
 * model.ts: the data shape of a page in the builder, and the pure functions that edit it.
 *
 * Where it lives: apps/builder/src. Every other builder file reads and writes this shape.
 * Problem: a page is a tree (containers hold children) that the designer edits, saves and reloads.
 * It needs one clear, validated structure, and edits that never mutate the previous state.
 * What it does: defines Project and BNode, the Zod schema ProjectSchema that checks a saved or
 * imported file (parseProject), and helpers to find, insert, move, clone and remove nodes. DEVICES
 * holds the canvas widths for mobile (375), tablet (768) and desktop (1100).
 * Gotcha: all helpers return new trees, never change one in place. store.ts relies on this to keep
 * undo and redo history. Free positions (pos) only apply to top-level nodes, since nested nodes
 * follow their parent's layout.
 */
import { z } from 'zod';
import { normalizeSkin, type Skin } from './tokens';

export type Device = 'mobile' | 'tablet' | 'desktop';
export const DEVICES: Record<Device, number> = { mobile: 375, tablet: 768, desktop: 1100 };

export interface Pos {
  x: number;
  y: number;
}

export interface BNode {
  id: string;
  type: string;
  name?: string;
  props: Record<string, unknown>;
  /** Free position, only for top-level nodes. Nested nodes follow their parent's layout. */
  pos?: Pos;
  /** Fixed size in px, only for free (top-level) nodes. Unset means the block sizes itself. */
  size?: { w?: number; h?: number };
  hidden?: boolean;
  locked?: boolean;
  children: BNode[];
}

export interface Project {
  version: 1;
  name: string;
  theme: 'light' | 'dark';
  skin: Skin;
  root: BNode[];
}

const NodeSchema: z.ZodType<BNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    type: z.string().min(1),
    name: z.string().optional(),
    props: z.record(z.string(), z.unknown()).default({}),
    pos: z.object({ x: z.number(), y: z.number() }).optional(),
    size: z.object({ w: z.number().optional(), h: z.number().optional() }).optional(),
    hidden: z.boolean().optional(),
    locked: z.boolean().optional(),
    children: z.array(NodeSchema).default([]),
  }),
) as z.ZodType<BNode>;

export const ProjectSchema: z.ZodType<Project> = z.object({
  version: z.literal(1),
  name: z.string().default('Untitled'),
  theme: z.enum(['light', 'dark']).default('dark'),
  // Saved pages from before the design-system skins name apds, paper or mono: they open on a real skin.
  skin: z.unknown().transform(normalizeSkin),
  root: z.array(NodeSchema).default([]),
}) as z.ZodType<Project>;

export function parseProject(
  json: string,
): { ok: true; project: Project } | { ok: false; error: string } {
  try {
    const r = ProjectSchema.safeParse(JSON.parse(json));
    if (r.success) return { ok: true, project: r.data };
    return { ok: false, error: r.error.issues[0]?.message ?? 'Invalid project' };
  } catch {
    return { ok: false, error: 'Not valid JSON' };
  }
}

let counter = 0;
export const newId = (): string =>
  `n${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const emptyProject = (): Project => ({
  version: 1,
  name: 'Untitled',
  theme: 'dark',
  skin: 'default',
  root: [],
});

export const makeNode = (type: string, props: Record<string, unknown> = {}): BNode => ({
  id: newId(),
  type,
  props,
  children: [],
});

/** Deep copy with fresh ids. */
export function cloneNode(n: BNode): BNode {
  return { ...n, id: newId(), props: { ...n.props }, children: n.children.map(cloneNode) };
}

export function findNode(list: BNode[], id: string): BNode | undefined {
  for (const n of list) {
    if (n.id === id) return n;
    const hit = findNode(n.children, id);
    if (hit) return hit;
  }
  return undefined;
}

export interface Located {
  node: BNode;
  parent: BNode | null;
  index: number;
}

export function locate(
  list: BNode[],
  id: string,
  parent: BNode | null = null,
): Located | undefined {
  for (let i = 0; i < list.length; i++) {
    const n = list[i] as BNode;
    if (n.id === id) return { node: n, parent, index: i };
    const hit = locate(n.children, id, n);
    if (hit) return hit;
  }
  return undefined;
}

/** The nodes from the top of the page down to `id`, both ends included. Empty when the id is not in the tree. */
export function pathTo(list: BNode[], id: string): BNode[] {
  for (const n of list) {
    if (n.id === id) return [n];
    const below = pathTo(n.children, id);
    if (below.length) return [n, ...below];
  }
  return [];
}

export const contains = (n: BNode, id: string): boolean =>
  n.id === id || n.children.some((c) => contains(c, id));

/** Immutable map over the tree: `fn` returns a replacement node, or null to remove it. */
export function mapTree(list: BNode[], fn: (n: BNode) => BNode | null): BNode[] {
  const out: BNode[] = [];
  for (const n of list) {
    const next = fn(n);
    if (next) out.push({ ...next, children: mapTree(next.children, fn) });
  }
  return out;
}

export function updateNode(list: BNode[], id: string, patch: (n: BNode) => BNode): BNode[] {
  return mapTree(list, (n) => (n.id === id ? patch(n) : n));
}

export const removeNode = (list: BNode[], id: string): BNode[] =>
  mapTree(list, (n) => (n.id === id ? null : n));

/** Inserts `node` into `parentId` (null = root) at `index` (clamped). */
export function insertNode(
  list: BNode[],
  parentId: string | null,
  index: number,
  node: BNode,
): BNode[] {
  const put = (arr: BNode[]) => {
    const copy = [...arr];
    copy.splice(Math.max(0, Math.min(index, copy.length)), 0, node);
    return copy;
  };
  if (parentId === null) return put(list);
  return mapTree(list, (n) => (n.id === parentId ? { ...n, children: put(n.children) } : n));
}

/** Moves a node; refuses to drop a node inside itself. Index refers to the list after removal. */
export function moveNode(
  list: BNode[],
  id: string,
  parentId: string | null,
  index: number,
  pos?: Pos,
): BNode[] {
  const found = findNode(list, id);
  if (!found) return list;
  if (parentId !== null && contains(found, parentId)) return list;
  const moved: BNode =
    parentId === null ? { ...found, pos } : { ...found, pos: undefined, size: undefined };
  if (parentId === null && !pos) delete moved.pos;
  return insertNode(removeNode(list, id), parentId, index, moved);
}

/** Moves a node one step among its siblings. */
export function shiftNode(list: BNode[], id: string, delta: number): BNode[] {
  const loc = locate(list, id);
  if (!loc) return list;
  const target = loc.index + delta;
  const siblings = loc.parent ? loc.parent.children : list;
  if (target < 0 || target >= siblings.length) return list;
  return moveNode(list, id, loc.parent?.id ?? null, target, loc.node.pos);
}

export const nodeCount = (list: BNode[]): number =>
  list.reduce((n, c) => n + 1 + nodeCount(c.children), 0);

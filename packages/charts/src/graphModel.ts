/**
 * graphModel.ts: the data and rules of the node editor, with no React and no DOM.
 *
 * Context: NodeEditor.tsx lets people wire nodes into a flow. Everything that decides what is
 * allowed, and what the graph looks like after an action, lives here so it can be tested alone.
 * What it implements: the Graph types (nodes with input and output pins, edges between pins),
 * connect (adds a link, refusing a loop with a plain-language reason), removeNodes, removeEdge,
 * moveNode, a generic undo and redo history (commit, undo, redo, capped at 100 steps), geometry
 * helpers (pin positions, node height, wire paths, fitView), detailAt (how much to draw at a zoom
 * level) and topoOrder (a run order for the flow, or null when it has a cycle).
 * Gotcha: every function returns a new graph and never mutates the one it gets, so history works.
 */
/** Pure node-graph model: connect rules, cycle check, history, geometry. */

export type Kind = 'source' | 'process' | 'output';
export interface GNode {
  id: string;
  label: string;
  kind: Kind;
  x: number;
  y: number;
  inputs: string[];
  outputs: string[];
}
export interface PinRef {
  node: string;
  pin: number;
}
export interface GEdge {
  id: string;
  from: PinRef;
  to: PinRef;
}
export interface Graph {
  nodes: GNode[];
  edges: GEdge[];
}

export const NODE_W = 150;
const HEAD = 26;
const ROW = 18;

export const nodeHeight = (n: GNode) =>
  HEAD + Math.max(1, n.inputs.length, n.outputs.length) * ROW + 8;

/** World position of a pin's connection point. */
export function pinPos(n: GNode, side: 'in' | 'out', pin: number) {
  return { x: n.x + (side === 'out' ? NODE_W : 0), y: n.y + HEAD + pin * ROW + ROW / 2 };
}

/** True when adding an edge from `fromNode` to `toNode` would close a loop. */
export function wouldCycle(g: Graph, fromNode: string, toNode: string): boolean {
  if (fromNode === toNode) return true;
  const out = new Map<string, string[]>();
  for (const e of g.edges) out.set(e.from.node, [...(out.get(e.from.node) ?? []), e.to.node]);
  const seen = new Set<string>();
  const stack = [toNode];
  while (stack.length) {
    const cur = stack.pop() as string;
    if (cur === fromNode) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    stack.push(...(out.get(cur) ?? []));
  }
  return false;
}

/** Message keys for refused wires; `reason` is the English text, `reasonKey` the catalog key. */
export type ConnectReasonKey =
  | 'Charts.NodeEditor.Error.Unknown'
  | 'Charts.NodeEditor.Error.Direction'
  | 'Charts.NodeEditor.Error.Duplicate'
  | 'Charts.NodeEditor.Error.Loop';

export type ConnectResult =
  { ok: true; graph: Graph } | { ok: false; reason: string; reasonKey: ConnectReasonKey };

/** Connect an output pin to an input pin. An input holds one wire: a new one replaces the old. */
export function connect(g: Graph, from: PinRef, to: PinRef, id = `e${Date.now()}`): ConnectResult {
  const a = g.nodes.find((n) => n.id === from.node);
  const b = g.nodes.find((n) => n.id === to.node);
  if (!a || !b)
    return { ok: false, reason: 'Unknown node', reasonKey: 'Charts.NodeEditor.Error.Unknown' };
  if (from.pin >= a.outputs.length || to.pin >= b.inputs.length)
    return {
      ok: false,
      reason: 'Wires go from an output to an input',
      reasonKey: 'Charts.NodeEditor.Error.Direction',
    };
  if (g.edges.some((e) => same(e.from, from) && same(e.to, to)))
    return {
      ok: false,
      reason: 'Already connected',
      reasonKey: 'Charts.NodeEditor.Error.Duplicate',
    };
  const rest = g.edges.filter((e) => !same(e.to, to));
  if (wouldCycle({ ...g, edges: rest }, from.node, to.node))
    return {
      ok: false,
      reason: 'That would create a loop',
      reasonKey: 'Charts.NodeEditor.Error.Loop',
    };
  return { ok: true, graph: { ...g, edges: [...rest, { id, from, to }] } };
}
const same = (a: PinRef, b: PinRef) => a.node === b.node && a.pin === b.pin;

export function removeNodes(g: Graph, ids: Set<string>): Graph {
  return {
    nodes: g.nodes.filter((n) => !ids.has(n.id)),
    edges: g.edges.filter((e) => !ids.has(e.from.node) && !ids.has(e.to.node)),
  };
}
export const removeEdge = (g: Graph, id: string): Graph => ({
  ...g,
  edges: g.edges.filter((e) => e.id !== id),
});
export const moveNode = (g: Graph, id: string, x: number, y: number): Graph => ({
  ...g,
  nodes: g.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
});

/** Snapshot history with a cap; the present is `.present`. */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}
export const history = <T>(present: T): History<T> => ({ past: [], present, future: [] });
export function commit<T>(h: History<T>, next: T, cap = 100): History<T> {
  if (Object.is(next, h.present)) return h;
  return { past: [...h.past, h.present].slice(-cap), present: next, future: [] };
}
export function undo<T>(h: History<T>): History<T> {
  const p = h.past[h.past.length - 1];
  if (p === undefined) return h;
  return { past: h.past.slice(0, -1), present: p, future: [h.present, ...h.future] };
}
export function redo<T>(h: History<T>): History<T> {
  const [n, ...rest] = h.future;
  if (n === undefined) return h;
  return { past: [...h.past, h.present], present: n, future: rest };
}

export function bounds(nodes: GNode[]) {
  if (nodes.length === 0) return { x: 0, y: 0, w: 1, h: 1 };
  const x0 = Math.min(...nodes.map((n) => n.x));
  const y0 = Math.min(...nodes.map((n) => n.y));
  const x1 = Math.max(...nodes.map((n) => n.x + NODE_W));
  const y1 = Math.max(...nodes.map((n) => n.y + nodeHeight(n)));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** View that fits the graph into a w x h viewport with padding. */
export function fitView(nodes: GNode[], w: number, h: number, pad = 32) {
  const b = bounds(nodes);
  const k = Math.min(2, Math.max(0.2, Math.min((w - pad * 2) / b.w, (h - pad * 2) / b.h)));
  return { k, x: (w - b.w * k) / 2 - b.x * k, y: (h - b.h * k) / 2 - b.y * k };
}

export type Detail = 'dot' | 'title' | 'full';
/** Semantic zoom: how much of a node to draw at zoom k. */
export const detailAt = (k: number): Detail => (k < 0.45 ? 'dot' : k < 1.1 ? 'title' : 'full');

export function wirePath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = Math.max(40, Math.abs(b.x - a.x) * 0.5);
  return `M${a.x},${a.y}C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
}

/** Topological order, or null when the graph has a cycle (e.g. loaded from bad data). */
export function topoOrder(g: Graph): string[] | null {
  const indeg = new Map(g.nodes.map((n) => [n.id, 0]));
  for (const e of g.edges) indeg.set(e.to.node, (indeg.get(e.to.node) ?? 0) + 1);
  const q = [...indeg].filter(([, d]) => d === 0).map(([id]) => id);
  const out: string[] = [];
  while (q.length) {
    const id = q.shift() as string;
    out.push(id);
    for (const e of g.edges)
      if (e.from.node === id) {
        const d = (indeg.get(e.to.node) ?? 0) - 1;
        indeg.set(e.to.node, d);
        if (d === 0) q.push(e.to.node);
      }
  }
  return out.length === g.nodes.length ? out : null;
}

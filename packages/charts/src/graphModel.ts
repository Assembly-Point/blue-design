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
import type { NodeRunStatus } from './nodeStatus';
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
  /** Optional pin type per input / output index. A missing type is 'any' and matches everything. */
  inTypes?: string[];
  outTypes?: string[];
  /** Run state, used when the editor's status record has no entry for this node. Missing means idle. */
  status?: NodeRunStatus;
  /** One line of preview text shown in the node body. */
  preview?: string;
  /** Skipped when the flow runs: its input passes through untouched. See setBypass. */
  bypassed?: boolean;
}
/** A named set of nodes, drawn as one frame. A node belongs to at most one group. */
export interface Group {
  id: string;
  label: string;
  members: string[];
  /** Every member is skipped when the flow runs. */
  bypassed?: boolean;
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
  groups?: Group[];
}

/** Type of a pin, 'any' when the node does not declare one. */
export function pinType(n: GNode, side: 'in' | 'out', pin: number): string {
  return (side === 'out' ? n.outTypes : n.inTypes)?.[pin] ?? 'any';
}
/** Two pin types connect when equal or when either side is 'any'. */
export const typesMatch = (out: string, input: string) =>
  out === input || out === 'any' || input === 'any';

export const NODE_W = 210;
/** Title start inside a card, right inset (status dot), and average advance of the bold 13 px title, in graph units. */
export const TITLE_X = 44;
export const TITLE_INSET = 28;
export const TITLE_CHAR_UNITS = 7.8;
/** Card width in graph units: at least NODE_W, wide enough for the whole title at 100 percent. */
export const nodeWidth = (label: string) =>
  Math.max(NODE_W, Math.ceil(TITLE_X + TITLE_INSET + label.length * TITLE_CHAR_UNITS));
export const HEAD = 34;
export const ROW = 22;
/** Body strip under the pins: preview text on top, status badge below. */
export const BODY_H = 44;

export const nodeHeight = (n: GNode) =>
  HEAD + Math.max(1, n.inputs.length, n.outputs.length) * ROW + 8 + BODY_H;

/** World position of a pin's connection point. */
export function pinPos(n: GNode, side: 'in' | 'out', pin: number) {
  return {
    x: n.x + (side === 'out' ? nodeWidth(n.label) : 0),
    y: n.y + HEAD + pin * ROW + ROW / 2,
  };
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
  | 'Charts.NodeEditor.Error.TypeNames'
  | 'Charts.NodeEditor.Error.Loop';

/** The two data types of a refused wire: the sender's type and the type the input expects. */
export interface TypeRefusal {
  from: string;
  to: string;
}
/** English reason for a type mismatch, e.g. `text cannot connect to files`. The UI translates it. */
export const typeRefusal = ({ from, to }: TypeRefusal) => `${from} cannot connect to ${to}`;

export type ConnectResult =
  | { ok: true; graph: Graph }
  | { ok: false; reason: string; reasonKey: ConnectReasonKey; params?: TypeRefusal };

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
  const sent = pinType(a, 'out', from.pin);
  const wanted = pinType(b, 'in', to.pin);
  if (!typesMatch(sent, wanted)) {
    const params = { from: sent, to: wanted };
    return {
      ok: false,
      reason: typeRefusal(params),
      reasonKey: 'Charts.NodeEditor.Error.TypeNames',
      params,
    };
  }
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
  const next: Graph = {
    nodes: g.nodes.filter((n) => !ids.has(n.id)),
    edges: g.edges.filter((e) => !ids.has(e.from.node) && !ids.has(e.to.node)),
  };
  if (g.groups) next.groups = pruneGroups(g.groups, (m) => !ids.has(m));
  return next;
}

/** Keep only members that pass `keep`, and drop groups left empty. */
function pruneGroups(groups: Group[], keep: (member: string) => boolean): Group[] {
  return groups
    .map((grp) => ({ ...grp, members: grp.members.filter(keep) }))
    .filter((grp) => grp.members.length > 0);
}

/**
 * Put nodes into a new group. Unknown and duplicate ids are ignored; a node already in another
 * group moves to the new one. Returns the graph unchanged when no known node is selected.
 */
export function groupNodes(g: Graph, ids: string[], label: string, id = `g${Date.now()}`): Graph {
  const known = new Set(g.nodes.map((n) => n.id));
  const members = [...new Set(ids)].filter((m) => known.has(m));
  if (members.length === 0) return g;
  const taken = new Set(members);
  const others = pruneGroups(g.groups ?? [], (m) => !taken.has(m));
  return { ...g, groups: [...others, { id, label, members }] };
}

/**
 * Bypass, ported from Chess (editor.ts toggleBypass and the section bypass in groups.ts): a
 * bypassed node stays wired but is skipped when the flow runs, so its input passes straight to
 * its output. It is the quick way to compare "with" and "without" a step without losing its wires.
 * A bypassed group bypasses every member.
 */
export function isBypassed(g: Graph, nodeId: string): boolean {
  const node = g.nodes.find((n) => n.id === nodeId);
  if (node?.bypassed) return true;
  return (g.groups ?? []).some((grp) => grp.bypassed && grp.members.includes(nodeId));
}

/**
 * Turns bypass on or off for these nodes. With `on` left out it flips: if any of them is active,
 * all become bypassed (the same rule as a mixed checkbox), otherwise all come back.
 */
export function setBypass(g: Graph, ids: Set<string>, on?: boolean): Graph {
  const targets = g.nodes.filter((n) => ids.has(n.id));
  if (targets.length === 0) return g;
  const next = on ?? targets.some((n) => !n.bypassed);
  return {
    ...g,
    nodes: g.nodes.map((n) => {
      if (!ids.has(n.id)) return n;
      if (next) return { ...n, bypassed: true };
      const { bypassed: _dropped, ...rest } = n;
      return rest;
    }),
  };
}

/** Bypasses (or brings back) a whole group. */
export function setGroupBypass(g: Graph, groupId: string, on: boolean): Graph {
  if (!g.groups?.some((grp) => grp.id === groupId)) return g;
  return {
    ...g,
    groups: g.groups.map((grp) => (grp.id === groupId ? { ...grp, bypassed: on } : grp)),
  };
}

/** Dissolve a group; its nodes stay where they are. */
export function ungroup(g: Graph, groupId: string): Graph {
  if (!g.groups?.some((grp) => grp.id === groupId)) return g;
  return { ...g, groups: g.groups.filter((grp) => grp.id !== groupId) };
}

export type IssueCode =
  | 'missing-node'
  | 'bad-pin'
  | 'type-mismatch'
  | 'cycle'
  | 'unwired-input'
  | 'isolated-node'
  | 'stale-group-member';

export interface ValidationIssue {
  code: IssueCode;
  level: 'error' | 'warn';
  /** English fallback; the UI translates from `code`. */
  message: string;
  /** Type mismatches only: the translatable reason, filled with the two type names. */
  reasonKey?: ConnectReasonKey;
  params?: TypeRefusal;
  node?: string;
  pin?: number;
  edge?: string;
}

/** Problems in a graph, errors first. Loaded data can break rules that connect() enforces. */
export function validateGraph(g: Graph): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  const wired = new Set<string>();
  for (const e of g.edges) {
    const a = byId.get(e.from.node);
    const b = byId.get(e.to.node);
    if (!a || !b) {
      const bad = a ? e.to.node : e.from.node;
      issues.push({
        code: 'missing-node',
        level: 'error',
        message: `Wire ${e.id} points to a missing node (${bad})`,
        edge: e.id,
        node: bad,
      });
      continue;
    }
    wired.add(a.id);
    wired.add(b.id);
    if (e.from.pin >= a.outputs.length || e.to.pin >= b.inputs.length) {
      issues.push({
        code: 'bad-pin',
        level: 'error',
        message: `Wire ${e.id} uses a pin that does not exist`,
        edge: e.id,
        node: e.from.pin >= a.outputs.length ? a.id : b.id,
      });
      continue;
    }
    const sent = pinType(a, 'out', e.from.pin);
    const wanted = pinType(b, 'in', e.to.pin);
    if (!typesMatch(sent, wanted)) {
      const params = { from: sent, to: wanted };
      issues.push({
        code: 'type-mismatch',
        level: 'error',
        message: typeRefusal(params),
        reasonKey: 'Charts.NodeEditor.Error.TypeNames',
        params,
        edge: e.id,
        node: b.id,
        pin: e.to.pin,
      });
    }
  }
  if (topoOrder(g) === null)
    issues.push({ code: 'cycle', level: 'error', message: 'The flow has a loop' });
  for (const n of g.nodes) {
    if (n.kind !== 'source')
      n.inputs.forEach((_, pin) => {
        if (!g.edges.some((e) => e.to.node === n.id && e.to.pin === pin))
          issues.push({
            code: 'unwired-input',
            level: 'warn',
            message: `${n.label} has an input with no wire`,
            node: n.id,
            pin,
          });
      });
    if (!wired.has(n.id))
      issues.push({
        code: 'isolated-node',
        level: 'warn',
        message: `${n.label} is not connected to anything`,
        node: n.id,
      });
  }
  for (const grp of g.groups ?? [])
    for (const m of grp.members)
      if (!byId.has(m))
        issues.push({
          code: 'stale-group-member',
          level: 'warn',
          message: `Group ${grp.label} lists a node that no longer exists`,
          node: m,
        });
  return [
    ...issues.filter((i) => i.level === 'error'),
    ...issues.filter((i) => i.level === 'warn'),
  ];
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
/** Jump back to the snapshot at `index` in `past`; the steps after it become redo steps. */
export function restoreTo<T>(h: History<T>, index: number): History<T> {
  if (index < 0 || index >= h.past.length) return h;
  return {
    past: h.past.slice(0, index),
    present: h.past[index] as T,
    future: [...h.past.slice(index + 1), h.present, ...h.future],
  };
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
  const x1 = Math.max(...nodes.map((n) => n.x + nodeWidth(n.label)));
  const y1 = Math.max(...nodes.map((n) => n.y + nodeHeight(n)));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Zoom at which node titles appear (below it nodes are dots). */
export const TITLE_K = 0.45;
/** Graphs up to this many nodes never fit below title zoom, so a small graph keeps its labels. */
export const TITLE_FIT_MAX_NODES = 12;

/** Zoom that fits the graph into a w x h viewport. Small graphs stay at title zoom or closer. */
export function fitZoom(nodes: GNode[], w: number, h: number, pad = 32) {
  const b = bounds(nodes);
  const k = Math.min(2, Math.max(0.2, Math.min((w - pad * 2) / b.w, (h - pad * 2) / b.h)));
  return nodes.length > 0 && nodes.length <= TITLE_FIT_MAX_NODES ? Math.max(k, TITLE_K) : k;
}

/** View that fits the graph into a w x h viewport with padding. */
export function fitView(nodes: GNode[], w: number, h: number, pad = 32) {
  const b = bounds(nodes);
  const k = fitZoom(nodes, w, h, pad);
  return { k, x: (w - b.w * k) / 2 - b.x * k, y: (h - b.h * k) / 2 - b.y * k };
}

export type Detail = 'dot' | 'title' | 'full';
/** Semantic zoom: how much of a node to draw at zoom k. */
export const detailAt = (k: number): Detail => (k < TITLE_K ? 'dot' : k < 1.1 ? 'title' : 'full');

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

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Rectangle from two opposite corners, whichever way the drag went. */
export const rectFromCorners = (x0: number, y0: number, x1: number, y1: number): Rect => ({
  x: Math.min(x0, x1),
  y: Math.min(y0, y1),
  w: Math.abs(x1 - x0),
  h: Math.abs(y1 - y0),
});

/** Ids of the nodes that touch the marquee rectangle (a node box overlapping it at all). */
export function selectInRect(nodes: GNode[], r: Rect): Set<string> {
  const out = new Set<string>();
  for (const n of nodes) {
    const h = nodeHeight(n);
    if (n.x <= r.x + r.w && n.x + nodeWidth(n.label) >= r.x && n.y <= r.y + r.h && n.y + h >= r.y)
      out.add(n.id);
  }
  return out;
}

/**
 * Copy of the selected nodes plus the wires that join two selected nodes. Wires leaving the
 * selection are not copied.
 */
export function copySelection(g: Graph, ids: Set<string>): Graph {
  return {
    nodes: g.nodes.filter((n) => ids.has(n.id)),
    edges: g.edges.filter((e) => ids.has(e.from.node) && ids.has(e.to.node)),
  };
}

/**
 * Adds a clipboard subgraph to `g` with every node and wire given a new id (via `mkId`) and
 * shifted by (dx, dy). Wires that point at a node outside the clipboard are dropped.
 * Returns the new graph and the ids of the pasted nodes, so the caller can select them.
 */
export function pasteGraph(
  g: Graph,
  clip: Graph,
  dx: number,
  dy: number,
  mkId: (kind: 'node' | 'edge', index: number) => string,
): { graph: Graph; ids: string[] } {
  const remap = new Map<string, string>();
  const nodes = clip.nodes.map((n, i) => {
    const id = mkId('node', i);
    remap.set(n.id, id);
    return { ...n, id, x: n.x + dx, y: n.y + dy };
  });
  const edges = clip.edges
    .filter((e) => remap.has(e.from.node) && remap.has(e.to.node))
    .map((e, i) => ({
      id: mkId('edge', i),
      from: { node: remap.get(e.from.node) as string, pin: e.from.pin },
      to: { node: remap.get(e.to.node) as string, pin: e.to.pin },
    }));
  return {
    graph: { nodes: [...g.nodes, ...nodes], edges: [...g.edges, ...edges] },
    ids: nodes.map((n) => n.id),
  };
}

/** One entry of the add-node library: what a node kind looks like before it is placed. */
export interface LibraryItem {
  kind: Kind;
  label: string;
  category: string;
  inputs: string[];
  outputs: string[];
}

const foldText = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Entries whose label or category contains every word of the query (case and accents ignored). */
export function filterLibrary<T extends Pick<LibraryItem, 'label' | 'category'>>(
  items: T[],
  query: string,
): T[] {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return items;
  return items.filter((it) => {
    const hay = foldText(`${it.label} ${it.category}`);
    return words.every((w) => hay.includes(w));
  });
}

/**
 * Put `node` on the wire `edgeId`: source -> node input 0, node output 0 -> old target.
 * Refuses when the node has no input or no output, or when either new wire is not allowed.
 */
export function insertOnEdge(
  g: Graph,
  edgeId: string,
  node: GNode,
  ids: [string, string],
): ConnectResult {
  const e = g.edges.find((x) => x.id === edgeId);
  if (!e)
    return { ok: false, reason: 'Unknown node', reasonKey: 'Charts.NodeEditor.Error.Unknown' };
  if (node.inputs.length === 0 || node.outputs.length === 0)
    return {
      ok: false,
      reason: 'Wires go from an output to an input',
      reasonKey: 'Charts.NodeEditor.Error.Direction',
    };
  const base: Graph = {
    nodes: [...g.nodes, node],
    edges: g.edges.filter((x) => x.id !== edgeId),
  };
  const into = connect(base, e.from, { node: node.id, pin: 0 }, ids[0]);
  if (!into.ok) return into;
  return connect(into.graph, { node: node.id, pin: 0 }, e.to, ids[1]);
}

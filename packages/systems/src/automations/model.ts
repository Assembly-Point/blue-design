/**
 * model.ts: the pure data model of an automation (nodes, wires, pin types, levels) with no UI and no network
 *
 * Context: an automation is a graph. Before anything runs or is drawn, the app must know which
 * nodes exist, which outputs can connect to which inputs, and whether the graph has a loop. This file
 * answers those questions with plain data, so it can be tested without a browser.
 * What it implements: NodeDef describes a kind of node (its category: trigger, logic or action, and the
 * data type it takes and gives, such as Message, Text or Task). Workflow, WfNode and WfEdge hold one
 * automation. createRegistry() indexes the available node kinds, and demoNodes is a small example
 * catalog that apps replace with their own. makeNode() and connect() build the graph, and connect()
 * refuses a wire that would create a cycle or join incompatible types. levels() groups nodes into
 * layers of node ids, which is the order the graph is drawn in.
 * Gotcha: triggers have no input type, so nothing can be wired into them.
 */
export type DataType = 'Message' | 'Text' | 'Task' | 'Any';
export type NodeCategory = 'trigger' | 'logic' | 'action';

export interface NodeDef {
  type: string;
  name: string;
  category: NodeCategory;
  /** Data type produced; triggers and logic nodes produce, actions may produce Any. */
  out?: DataType;
  /** Data type accepted; absent for triggers. */
  in?: DataType;
}

export interface WfNode {
  id: string;
  type: string;
  config: Record<string, unknown>;
  x: number;
  y: number;
}
export interface WfEdge {
  id: string;
  from: string;
  to: string;
}
export interface Workflow {
  id: string;
  name: string;
  enabled: boolean;
  nodes: WfNode[];
  edges: WfEdge[];
}

export type NodeRegistry = Map<string, NodeDef>;

export function createRegistry(defs: NodeDef[]): NodeRegistry {
  return new Map(defs.map((d) => [d.type, d]));
}

/** Demo catalog; apps register their own. */
export const demoNodes: NodeDef[] = [
  { type: 'schedule.in', name: 'Schedule', category: 'trigger', out: 'Message' },
  { type: 'webhook.in', name: 'Webhook', category: 'trigger', out: 'Message' },
  { type: 'filter', name: 'Filter', category: 'logic', in: 'Any', out: 'Message' },
  { type: 'template', name: 'Template', category: 'logic', in: 'Message', out: 'Text' },
  { type: 'wait', name: 'Wait', category: 'logic', in: 'Any', out: 'Any' },
  { type: 'assistant.ask', name: 'Ask assistant', category: 'action', in: 'Text', out: 'Text' },
  { type: 'note.create', name: 'Create note', category: 'action', in: 'Text' },
  { type: 'task.create', name: 'Create task', category: 'action', in: 'Text', out: 'Task' },
];

export function makeNode(
  type: string,
  id: string,
  x = 0,
  y = 0,
  config: Record<string, unknown> = {},
): WfNode {
  return { id, type, config, x, y };
}

export function emptyWorkflow(id: string, name: string): Workflow {
  return { id, name, enabled: false, nodes: [], edges: [] };
}

/** True when `to` is reachable from `from` following wires. */
export function reaches(w: Workflow, from: string, to: string): boolean {
  const seen = new Set<string>();
  const stack = [from];
  while (stack.length) {
    const cur = stack.pop() as string;
    if (cur === to) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const e of w.edges) if (e.from === cur) stack.push(e.to);
  }
  return false;
}

export type WireError =
  'missing-node' | 'self' | 'duplicate' | 'trigger-input' | 'no-output' | 'type-mismatch' | 'cycle';

export function compatible(out: DataType | undefined, inn: DataType | undefined): boolean {
  if (!out || !inn) return false;
  return out === inn || inn === 'Any' || out === 'Any';
}

export function wireError(
  w: Workflow,
  reg: NodeRegistry,
  from: string,
  to: string,
): WireError | null {
  const a = w.nodes.find((n) => n.id === from);
  const b = w.nodes.find((n) => n.id === to);
  if (!a || !b) return 'missing-node';
  if (from === to) return 'self';
  if (w.edges.some((e) => e.from === from && e.to === to)) return 'duplicate';
  const da = reg.get(a.type);
  const db = reg.get(b.type);
  if (!da?.out) return 'no-output';
  if (!db?.in) return 'trigger-input';
  if (!compatible(da.out, db.in)) return 'type-mismatch';
  // Adding from -> to makes a cycle exactly when `from` is already reachable from `to`.
  if (reaches(w, to, from)) return 'cycle';
  return null;
}

export function connect(
  w: Workflow,
  reg: NodeRegistry,
  from: string,
  to: string,
): { workflow: Workflow; error: WireError | null } {
  const error = wireError(w, reg, from, to);
  if (error) return { workflow: w, error };
  const id = `${from}->${to}`;
  return { workflow: { ...w, edges: [...w.edges, { id, from, to }] }, error: null };
}

export function removeNode(w: Workflow, id: string): Workflow {
  return {
    ...w,
    nodes: w.nodes.filter((n) => n.id !== id),
    edges: w.edges.filter((e) => e.from !== id && e.to !== id),
  };
}

/** Topological levels: nodes in one level are independent and can run in parallel. */
export function levels(w: Workflow): string[][] {
  const indeg = new Map(w.nodes.map((n) => [n.id, 0]));
  for (const e of w.edges) indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  const out: string[][] = [];
  let frontier = [...indeg].filter(([, d]) => d === 0).map(([id]) => id);
  const done = new Set<string>();
  while (frontier.length) {
    out.push(frontier);
    for (const id of frontier) done.add(id);
    const next = new Set<string>();
    for (const id of frontier) {
      for (const e of w.edges.filter((x) => x.from === id)) {
        indeg.set(e.to, (indeg.get(e.to) ?? 1) - 1);
        if (indeg.get(e.to) === 0 && !done.has(e.to)) next.add(e.to);
      }
    }
    frontier = [...next];
  }
  return out;
}

export const order = (w: Workflow): string[] => levels(w).flat();

export type IssueKind = 'no-trigger' | 'unknown-type' | 'unwired' | 'cycle';
export interface Issue {
  kind: IssueKind;
  node?: string;
}

export function issues(w: Workflow, reg: NodeRegistry): Issue[] {
  const out: Issue[] = [];
  if (!w.nodes.some((n) => reg.get(n.type)?.category === 'trigger'))
    out.push({ kind: 'no-trigger' });
  for (const n of w.nodes) {
    const d = reg.get(n.type);
    if (!d) out.push({ kind: 'unknown-type', node: n.id });
    else if (d.category !== 'trigger' && !w.edges.some((e) => e.to === n.id))
      out.push({ kind: 'unwired', node: n.id });
  }
  if (order(w).length < w.nodes.length) out.push({ kind: 'cycle' });
  return out;
}

/** Defensive load: drops wires to missing nodes, duplicates and wires that would form a cycle. */
export function normalize(raw: unknown, reg: NodeRegistry): Workflow {
  const r = (raw ?? {}) as Partial<Workflow>;
  const nodes = (Array.isArray(r.nodes) ? r.nodes : [])
    .filter((n): n is WfNode => !!n && typeof n.id === 'string' && typeof n.type === 'string')
    .map((n) => ({ ...n, config: n.config ?? {}, x: Number(n.x) || 0, y: Number(n.y) || 0 }));
  let w: Workflow = {
    id: String(r.id ?? 'wf'),
    name: String(r.name ?? ''),
    enabled: !!r.enabled,
    nodes,
    edges: [],
  };
  for (const e of Array.isArray(r.edges) ? r.edges : []) {
    w = connect(w, reg, e.from, e.to).workflow;
  }
  return w;
}

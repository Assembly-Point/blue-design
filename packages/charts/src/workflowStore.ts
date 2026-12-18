/**
 * workflowStore.ts: named node-graph workflows (create, rename, duplicate, delete, save, load,
 * JSON export and import) with no React and no DOM.
 *
 * Context: the node editor edits one graph at a time. People keep several flows, so the store
 * keeps a list of named graphs. The caller injects the storage (localStorage in an app, a Map in
 * tests), so this module never touches the browser by itself.
 * Gotcha: every read parses the stored JSON again, so a returned graph is a copy and editing it
 * does not change the store until save() is called.
 * Gotcha: importJson never throws. It returns error codes, and the caller translates them.
 */
import type { GEdge, GNode, Graph } from './graphModel';

export interface Workflow {
  id: string;
  name: string;
  graph: Graph;
  /** Epoch milliseconds of the last change to the name or the graph. */
  updated: number;
}

/** Minimal storage contract, satisfied by window.localStorage and by a Map-backed fake. */
export interface KeyValue {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export type ImportErrorCode = 'json' | 'graph' | 'name';
export type ImportResult =
  { ok: true; workflow: Workflow } | { ok: false; errors: ImportErrorCode[] };

export const WORKFLOW_STORAGE_KEY = 'apds.graph.workflows';

const KINDS = ['source', 'process', 'output'];

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === 'string');

function validNode(v: unknown): v is GNode {
  return (
    isObj(v) &&
    typeof v.id === 'string' &&
    typeof v.label === 'string' &&
    typeof v.kind === 'string' &&
    KINDS.includes(v.kind) &&
    typeof v.x === 'number' &&
    typeof v.y === 'number' &&
    isStrings(v.inputs) &&
    isStrings(v.outputs)
  );
}

function validEdge(v: unknown): v is GEdge {
  const pin = (p: unknown) => isObj(p) && typeof p.node === 'string' && typeof p.pin === 'number';
  return isObj(v) && typeof v.id === 'string' && pin(v.from) && pin(v.to);
}

/** True when `v` has the shape of a Graph. Groups are optional and copied as they are. */
export function isGraph(v: unknown): v is Graph {
  return (
    isObj(v) &&
    Array.isArray(v.nodes) &&
    v.nodes.every(validNode) &&
    Array.isArray(v.edges) &&
    v.edges.every(validEdge)
  );
}

/** Stored records are trusted only after the same check as an import. */
function parseList(raw: string | null): Workflow[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (w): w is Workflow =>
        isObj(w) &&
        typeof w.id === 'string' &&
        typeof w.name === 'string' &&
        typeof w.updated === 'number' &&
        isGraph(w.graph),
    );
  } catch {
    return [];
  }
}

export interface WorkflowStore {
  list(): Workflow[];
  get(id: string): Workflow | undefined;
  /** Adds a workflow. Returns undefined when the name is empty after trimming. */
  create(name: string, graph: Graph): Workflow | undefined;
  rename(id: string, name: string): boolean;
  duplicate(id: string, name: string): Workflow | undefined;
  remove(id: string): boolean;
  save(id: string, graph: Graph): boolean;
  load(id: string): Graph | undefined;
  exportJson(id: string): string | undefined;
  importJson(text: string, name: string): ImportResult;
}

/**
 * Creates a store over `kv`. `now` and `newId` are injectable so tests are deterministic.
 */
export function createWorkflowStore(
  kv: KeyValue,
  now: () => number = Date.now,
  newId: () => string = () => Math.random().toString(36).slice(2, 10),
): WorkflowStore {
  const read = () => parseList(kv.get(WORKFLOW_STORAGE_KEY));
  const write = (list: Workflow[]) => kv.set(WORKFLOW_STORAGE_KEY, JSON.stringify(list));
  const copy = (g: Graph): Graph => JSON.parse(JSON.stringify(g)) as Graph;
  const clean = (name: string) => name.trim();

  const store: WorkflowStore = {
    list: read,
    get: (id) => read().find((w) => w.id === id),
    create(name, graph) {
      const n = clean(name);
      if (!n) return undefined;
      const w: Workflow = { id: `wf-${newId()}`, name: n, graph: copy(graph), updated: now() };
      write([...read(), w]);
      return w;
    },
    rename(id, name) {
      const n = clean(name);
      const list = read();
      const hit = list.find((w) => w.id === id);
      if (!n || !hit) return false;
      write(list.map((w) => (w.id === id ? { ...w, name: n, updated: now() } : w)));
      return true;
    },
    duplicate(id, name) {
      const src = store.get(id);
      return src ? store.create(name, src.graph) : undefined;
    },
    remove(id) {
      const list = read();
      if (!list.some((w) => w.id === id)) return false;
      write(list.filter((w) => w.id !== id));
      return true;
    },
    save(id, graph) {
      const list = read();
      if (!list.some((w) => w.id === id)) return false;
      write(list.map((w) => (w.id === id ? { ...w, graph: copy(graph), updated: now() } : w)));
      return true;
    },
    load(id) {
      const w = store.get(id);
      return w ? copy(w.graph) : undefined;
    },
    exportJson(id) {
      const w = store.get(id);
      return w ? JSON.stringify({ name: w.name, graph: w.graph }, null, 2) : undefined;
    },
    importJson(text, name) {
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        return { ok: false, errors: ['json'] };
      }
      const graph = isObj(data) ? data.graph : undefined;
      const errors: ImportErrorCode[] = [];
      if (!isGraph(graph)) errors.push('graph');
      if (!clean(name)) errors.push('name');
      if (errors.length || !isGraph(graph)) return { ok: false, errors };
      const w = store.create(name, graph);
      return w ? { ok: true, workflow: w } : { ok: false, errors: ['name'] };
    },
  };
  return store;
}

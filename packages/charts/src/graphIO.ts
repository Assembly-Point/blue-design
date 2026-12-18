/**
 * graphIO.ts: save and load a node graph as a file, with no React and no DOM.
 *
 * Context: the file menu of NodeEditor exports the graph as JSON or SVG and imports a JSON file.
 * What it implements: serializeGraph (JSON text), parseGraph (checks the shape and that every wire
 * points at existing nodes and pins, returns an error code instead of throwing), exportSvg (a
 * picture of the nodes and wires at their graph positions).
 * Gotcha: parseGraph never trusts the file. A bad file returns an error code; the caller shows it.
 */
import {
  type GEdge,
  type GNode,
  type Graph,
  nodeHeight,
  nodeWidth,
  pinPos,
  wirePath,
} from './graphModel';

export type GraphImportError = 'json' | 'shape' | 'wire';
export type GraphImportResult = { ok: true; graph: Graph } | { ok: false; error: GraphImportError };

export const serializeGraph = (g: Graph): string => `${JSON.stringify(g, null, 2)}\n`;

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === 'string');
const isNode = (v: unknown): v is GNode =>
  isObj(v) &&
  typeof v.id === 'string' &&
  typeof v.label === 'string' &&
  (v.kind === 'source' || v.kind === 'process' || v.kind === 'output') &&
  typeof v.x === 'number' &&
  typeof v.y === 'number' &&
  isStrings(v.inputs) &&
  isStrings(v.outputs);
const isPin = (v: unknown): v is { node: string; pin: number } =>
  isObj(v) && typeof v.node === 'string' && typeof v.pin === 'number' && Number.isInteger(v.pin);
const isEdge = (v: unknown): v is GEdge =>
  isObj(v) && typeof v.id === 'string' && isPin(v.from) && isPin(v.to);

/** Reads a graph file. Checks the shape first, then that each wire joins real pins. */
export function parseGraph(text: string): GraphImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'json' };
  }
  if (!isObj(data) || !Array.isArray(data.nodes) || !Array.isArray(data.edges))
    return { ok: false, error: 'shape' };
  if (!data.nodes.every(isNode) || !data.edges.every(isEdge)) return { ok: false, error: 'shape' };
  const nodes = data.nodes as GNode[];
  const edges = data.edges as GEdge[];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const e of edges) {
    const from = byId.get(e.from.node);
    const to = byId.get(e.to.node);
    if (!from || !to) return { ok: false, error: 'wire' };
    if (e.from.pin >= from.outputs.length || e.to.pin >= to.inputs.length)
      return { ok: false, error: 'wire' };
  }
  const graph: Graph = { nodes, edges };
  if (isObj(data) && Array.isArray(data.groups)) graph.groups = data.groups as Graph['groups'];
  return { ok: true, graph };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A standalone SVG of the whole graph, sized to fit its nodes with a margin. */
export function exportSvg(g: Graph, pad = 24): string {
  const byId = new Map(g.nodes.map((n) => [n.id, n]));
  const right = Math.max(0, ...g.nodes.map((n) => n.x + nodeWidth(n.label)));
  const bottom = Math.max(0, ...g.nodes.map((n) => n.y + nodeHeight(n)));
  const left = Math.min(0, ...g.nodes.map((n) => n.x));
  const top = Math.min(0, ...g.nodes.map((n) => n.y));
  const w = right - left + pad * 2;
  const h = bottom - top + pad * 2;
  const wires = g.edges
    .map((e) => {
      const a = byId.get(e.from.node);
      const b = byId.get(e.to.node);
      if (!a || !b) return '';
      const d = wirePath(pinPos(a, 'out', e.from.pin), pinPos(b, 'in', e.to.pin));
      return `<path d="${d}" fill="none" stroke="#6b7280" stroke-width="2"/>`;
    })
    .join('');
  const cards = g.nodes
    .map((n) => {
      const cw = nodeWidth(n.label);
      const ch = nodeHeight(n);
      return `<g transform="translate(${n.x - left + pad} ${n.y - top + pad})"><rect width="${cw}" height="${ch}" rx="8" fill="#ffffff" stroke="#9ca3af"/><text x="12" y="18" font-family="sans-serif" font-size="12" fill="#111827">${esc(n.label)}</text></g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#f9fafb"/><g transform="translate(${-left + pad} ${-top + pad})">${wires}</g>${cards}</svg>\n`;
}

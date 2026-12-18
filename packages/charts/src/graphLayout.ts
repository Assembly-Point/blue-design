/**
 * graphLayout.ts: the "tidy the graph" action of the node editor, with no React and no DOM.
 *
 * Context: after many edits a flow looks like a tangle. layoutGraph puts each node in a column
 * given by its wire depth (sources left, every wire pointing right) and stacks the columns
 * without overlap. Gotcha: it moves nodes only. Ids, wires and groups are kept, and a graph with
 * a loop is returned unchanged, since it has no depth to show.
 */
import { type GNode, type Graph, nodeHeight, nodeWidth, topoOrder } from './graphModel';

/** Space between two columns, and between two nodes in one column, in graph units. */
export const LAYOUT_GAP_X = 80;
export const LAYOUT_GAP_Y = 32;

/** Left-to-right layered layout. Pure: the same graph always gives the same positions. */
export function layoutGraph(g: Graph): Graph {
  const order = topoOrder(g);
  if (order === null || g.nodes.length === 0) return g;

  const depth = new Map<string, number>(order.map((id) => [id, 0]));
  for (const id of order)
    for (const e of g.edges)
      if (e.from.node === id)
        depth.set(e.to.node, Math.max(depth.get(e.to.node) ?? 0, (depth.get(id) ?? 0) + 1));

  const columns: GNode[][] = [];
  for (const n of g.nodes) {
    const c = depth.get(n.id) ?? 0;
    const col = columns[c] ?? [];
    col.push(n);
    columns[c] = col;
  }

  const x0 = Math.min(...g.nodes.map((n) => n.x));
  const y0 = Math.min(...g.nodes.map((n) => n.y));
  const stride = Math.max(...g.nodes.map((n) => nodeWidth(n.label))) + LAYOUT_GAP_X;

  const pos = new Map<string, { x: number; y: number }>();
  columns.forEach((col, c) => {
    // Keep the order the nodes already have on screen; the sort is stable, so ties keep input order.
    let y = y0;
    for (const n of [...col].sort((a, b) => a.y - b.y)) {
      pos.set(n.id, { x: x0 + c * stride, y });
      y += nodeHeight(n) + LAYOUT_GAP_Y;
    }
  });

  return {
    ...g,
    nodes: g.nodes.map((n) => {
      const p = pos.get(n.id);
      return p ? { ...n, x: p.x, y: p.y } : n;
    }),
  };
}

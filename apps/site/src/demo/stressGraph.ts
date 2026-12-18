/**
 * stressGraph.ts: a generated node graph for the pan and zoom stress test on the graph demo page.
 *
 * Where it lives: apps/site/src/demo, picked in GraphDemo.tsx ('Orchard size' select).
 * Problem: the 9-node sample hides what the editor costs when it is large. A bigger orchard is the farm
 * grown to 100 or 500 rows, each row a node, wired from the well toward the packing house.
 * What it does: builds `count` nodes in a grid (columns of rows, sources on the left, outputs on the
 * right) and wires each node to earlier columns only, so the graph is always acyclic. The same
 * seed always gives the same graph, so timings and screenshots compare between runs.
 * Gotcha: every pin type is left as 'any', so no wire is broken and the validator stays quiet.
 */
import type { GEdge, GNode, Graph } from '@blue-design/charts';

/** Mulberry32: a tiny seeded PRNG, so the graph never depends on Math.random. */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Grid spacing of the generated nodes, in world units. */
const COL_GAP = 230;
const ROW_GAP = 110;

/**
 * Builds a deterministic graph of exactly `count` nodes. Every node after the first column gets
 * one wire from an earlier node, and about a third get a second wire, so 100 nodes carry about 130
 * wires.
 */
export function stressGraph(count: number, seed = 1, prefix = 'Row'): Graph {
  const cols = Math.max(1, Math.ceil(Math.sqrt(count)));
  const rows = Math.max(1, Math.ceil(count / cols));
  const rand = seededRandom(seed);
  const nodes: GNode[] = [];
  const edges: GEdge[] = [];
  for (let i = 0; i < count; i++) {
    const col = Math.floor(i / rows);
    const row = i % rows;
    const isSource = col === 0;
    const isOutput = col === cols - 1;
    nodes.push({
      id: `n${i}`,
      label: `${prefix} ${String(i + 1).padStart(3, '0')}`,
      kind: isSource ? 'source' : isOutput ? 'output' : 'process',
      x: col * COL_GAP,
      y: row * ROW_GAP,
      inputs: isSource ? [] : ['a', 'b'],
      outputs: isOutput ? [] : ['out'],
    });
  }
  for (let i = 0; i < count; i++) {
    const col = Math.floor(i / rows);
    if (col === 0) continue;
    const earlier = col * rows;
    edges.push({
      id: `e${edges.length}`,
      from: { node: `n${Math.floor(rand() * earlier)}`, pin: 0 },
      to: { node: `n${i}`, pin: 0 },
    });
    if (rand() < 0.33) {
      edges.push({
        id: `e${edges.length}`,
        from: { node: `n${Math.floor(rand() * earlier)}`, pin: 0 },
        to: { node: `n${i}`, pin: 1 },
      });
    }
  }
  return { nodes, edges };
}

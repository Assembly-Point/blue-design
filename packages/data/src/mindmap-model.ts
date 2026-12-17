/**
 * mindmap-model.ts: the layout rules of the mind map, with no React and no DOM.
 *
 * Context: MindMap.tsx draws a topic with branches. Each node names its parent, and this file works
 * out where each node goes, so the picture is predictable and testable.
 * What it implements: MindNode (id, title, parent) and MindPlaced (the node with its position), and
 * layoutMindMap, a left-to-right tree with one row per leaf and a column per depth, using the grid
 * steps you pass in (200 px wide and 48 px tall by default).
 * Gotcha: a node whose parent is unknown becomes a root, so a broken link still shows up on screen.
 */
export interface MindNode {
  id: string;
  title: string;
  /** Parent node id; omit for the root. */
  parent?: string;
}

export interface MindPlaced {
  id: string;
  title: string;
  depth: number;
  x: number;
  y: number;
  parent?: string;
}

/** Lays out nodes; `colW` and `rowH` are the grid steps in pixels. Unknown parents become roots. */
export function layoutMindMap(nodes: readonly MindNode[], colW = 200, rowH = 48): MindPlaced[] {
  const ids = new Set(nodes.map((n) => n.id));
  const kids = new Map<string | undefined, MindNode[]>();
  for (const n of nodes) {
    const key = n.parent && ids.has(n.parent) ? n.parent : undefined;
    kids.set(key, [...(kids.get(key) ?? []), n]);
  }
  const out: MindPlaced[] = [];
  let row = 0;
  const walk = (n: MindNode, depth: number, seen: Set<string>) => {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    const children = kids.get(n.id) ?? [];
    const startRow = row;
    if (children.length === 0) {
      out.push({
        id: n.id,
        title: n.title,
        depth,
        x: depth * colW,
        y: row * rowH,
        parent: n.parent,
      });
      row += 1;
      return;
    }
    for (const c of children) walk(c, depth + 1, seen);
    const first = out.find((p) => p.id === children[0]?.id);
    const last = out.find((p) => p.id === children[children.length - 1]?.id);
    const y0 = first?.y ?? startRow * rowH;
    const y1 = last?.y ?? y0;
    out.push({
      id: n.id,
      title: n.title,
      depth,
      x: depth * colW,
      y: (y0 + y1) / 2,
      parent: n.parent,
    });
  };
  const seen = new Set<string>();
  for (const r of kids.get(undefined) ?? []) walk(r, 0, seen);
  return out;
}

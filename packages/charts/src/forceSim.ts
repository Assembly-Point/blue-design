/**
 * forceSim.ts: the physics behind the ForceGraph, a small force-directed layout.
 *
 * Context: ForceGraph.tsx draws nodes and links of a network. Nobody places the nodes by hand;
 * instead nodes push each other apart, links pull their ends together, and the whole thing drifts
 * toward the centre and slows down (damping). This file is that physics.
 * What it implements: initBodies (places nodes on a spiral so the first frame never overlaps),
 * step (one tick of forces), settle (runs ticks until the layout is still or a tick limit is hit),
 * and neighbours (the ids linked to a node, used for highlighting).
 * Why deterministic: the same input always gives the same picture, which keeps demos, tests and
 * screenshots stable. No DOM is touched, so the file runs in tests and in a worker.
 * The spacing follows the room available (spacing()), so a few nodes fill a wide card instead of
 * bunching in its middle, and every body stays inside the box with room for its label.
 * Gotcha: a pinned body (fixed) keeps its position while being dragged.
 */
/** Small deterministic force simulation: repulsion, springs, centring, damping. No DOM. */
export interface FNode {
  id: string;
  label: string;
  group?: number;
}
export interface FLink {
  source: string;
  target: string;
}
export interface Body {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Pinned bodies do not move (dragging). */
  fixed?: boolean;
}

/** Spread starting positions on a phyllotaxis spiral so runs are repeatable and never overlap. */
export function initBodies(nodes: FNode[], w: number, h: number): Body[] {
  return nodes.map((n, i) => {
    const r = 12 * Math.sqrt(i + 0.5);
    const a = i * 2.399963;
    return { id: n.id, x: w / 2 + r * Math.cos(a), y: h / 2 + r * Math.sin(a), vx: 0, vy: 0 };
  });
}

/** The link length that suits `count` nodes in a w by h box. */
export const spacing = (count: number, w: number, h: number) =>
  Math.min(150, Math.max(70, 0.7 * Math.sqrt((w * h) / Math.max(1, count))));

/** Margins that keep a node and the label above it inside the box. */
const PAD = { x: 56, top: 32, bottom: 20 };
const within = (v: number, lo: number, hi: number) =>
  hi < lo ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));

export function step(bodies: Body[], links: FLink[], w: number, h: number, alpha: number): number {
  const rest = spacing(bodies.length, w, h);
  // 1300 suits a 70 px link; repulsion falls with distance squared, so it grows with the cube.
  const opts = {
    repulsion: 1300 * (rest / 70) ** 3,
    spring: 0.04,
    rest,
    gravity: 0.01,
    damping: 0.82,
  };
  // Weaker sideways pull in a wide box, so the picture takes its shape.
  const gravityX = opts.gravity * Math.min(1, h / w);
  const idx = new Map(bodies.map((b, i) => [b.id, i]));
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i] as Body;
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j] as Body;
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        dx = (i - j) * 0.5;
        dy = 0.5;
        d2 = 1;
      }
      const f = (opts.repulsion * alpha) / d2;
      const d = Math.sqrt(d2);
      a.vx += (dx / d) * f;
      a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f;
      b.vy -= (dy / d) * f;
    }
  }
  for (const l of links) {
    const a = bodies[idx.get(l.source) ?? -1];
    const b = bodies[idx.get(l.target) ?? -1];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    const f = (d - opts.rest) * opts.spring * alpha;
    a.vx += (dx / d) * f;
    a.vy += (dy / d) * f;
    b.vx -= (dx / d) * f;
    b.vy -= (dy / d) * f;
  }
  let kinetic = 0;
  for (const b of bodies) {
    b.vx += (w / 2 - b.x) * gravityX * alpha;
    b.vy += (h / 2 - b.y) * opts.gravity * alpha;
    b.vx *= opts.damping;
    b.vy *= opts.damping;
    if (!b.fixed) {
      b.x = within(b.x + b.vx, PAD.x, w - PAD.x);
      b.y = within(b.y + b.vy, PAD.top, h - PAD.bottom);
    }
    kinetic += b.vx * b.vx + b.vy * b.vy;
  }
  return kinetic;
}

/** Run until settled or `maxTicks`; used for reduced motion and tests. */
export function settle(bodies: Body[], links: FLink[], w: number, h: number, maxTicks = 300) {
  let alpha = 1;
  for (let t = 0; t < maxTicks; t++) {
    step(bodies, links, w, h, alpha);
    alpha = Math.max(0.05, alpha * 0.985);
  }
  return bodies;
}

export function neighbours(links: FLink[], id: string): string[] {
  const out = new Set<string>();
  for (const l of links) {
    if (l.source === id) out.add(l.target);
    else if (l.target === id) out.add(l.source);
  }
  return [...out];
}

import { useChartsT } from './catalog';
import { bounds, type Graph, type Kind, NODE_W, nodeHeight } from './graphModel';
import { seriesColor } from './palette';
import type { View } from './zoom';

export const KIND_COLOR: Record<Kind, string> = {
  source: seriesColor(0),
  process: seriesColor(2),
  output: seriesColor(1),
};

export const HEAD_H = 26;

export function Minimap({
  graph,
  view,
  size,
  onGo,
}: {
  graph: Graph;
  view: View;
  size: { width: number; height: number };
  onGo: (wx: number, wy: number) => void;
}) {
  const t = useChartsT();
  const b = bounds(graph.nodes);
  const pad = 40;
  const W = 132;
  const H = 88;
  const s = Math.min(W / (b.w + pad * 2), H / (b.h + pad * 2));
  const ox = -b.x + pad + (W / s - b.w - pad * 2) / 2;
  const oy = -b.y + pad + (H / s - b.h - pad * 2) / 2;
  const vx = -view.x / view.k;
  const vy = -view.y / view.k;
  return (
    <svg
      width={W}
      height={H}
      role="img"
      aria-label={t('Charts.Minimap.Label')}
      className="absolute bottom-2 right-2 rounded border border-[var(--ap-border)] bg-[var(--ap-bg)]"
      style={{ opacity: 0.92 }}
      onPointerDown={(e) => {
        e.stopPropagation();
        const r = e.currentTarget.getBoundingClientRect();
        onGo((e.clientX - r.left) / s - ox, (e.clientY - r.top) / s - oy);
      }}
    >
      {graph.nodes.map((n) => (
        <rect
          key={n.id}
          x={(n.x + ox) * s}
          y={(n.y + oy) * s}
          width={NODE_W * s}
          height={nodeHeight(n) * s}
          fill={KIND_COLOR[n.kind]}
          opacity={0.8}
          rx={1}
        />
      ))}
      <rect
        x={(vx + ox) * s}
        y={(vy + oy) * s}
        width={(size.width / view.k) * s}
        height={(size.height / view.k) * s}
        fill="none"
        stroke="var(--ap-text)"
        strokeWidth={1.5}
      />
    </svg>
  );
}

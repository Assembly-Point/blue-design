/**
 * ForceGraph.tsx: a network diagram of nodes and links that arranges itself, with a list fallback.
 *
 * Context: a chart of @blue-design/charts for relationships (who depends on what, linked pages, tags).
 * The layout is computed live by forceSim.ts, so the picture stays readable without hand placement.
 * What it implements: ForceGraph runs the simulation on each animation frame, lets the user drag a
 * node to pin it, and highlights a node's neighbours on hover or Enter. A toggle switches to a
 * sortable table of nodes and links, which is also the accessible twin of the graph.
 * Why a list too: reduced-motion users and screen reader users get the table by default.
 * Gotcha: new data restarts the simulation at full energy, and a drag warms it up again.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { motionReduced } from '@blue-design/ui';
import { List, Network } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { DataTable } from './DataTable';
import {
  type Body,
  type FLink,
  type FNode,
  initBodies,
  neighbours,
  settle,
  step,
} from './forceSim';
import { useResizeObserver } from './hooks';
import { seriesColor } from './palette';

/**
 * Force-directed graph with a list fallback (a sortable table of nodes and their links), which is
 * the default under reduced motion or when the user switches to it. Drag a node to pin it;
 * Enter or hover highlights its neighbours.
 */
export function ForceGraph({
  title,
  nodes,
  links,
  height = 320,
  defaultView = 'graph',
}: {
  title: string;
  nodes: FNode[];
  links: FLink[];
  height?: number;
  defaultView?: 'graph' | 'list';
}) {
  const t = useT();
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const [view, setView] = useState<'graph' | 'list'>(defaultView);
  const [, tick] = useState(0);
  const [hot, setHot] = useState<string | null>(null);
  const compare = useCompare();
  /** Where the press began, so a drag does not also pick the node. */
  const press = useRef({ x: 0, y: 0 });
  const bodies = useRef<Body[]>([]);
  const alpha = useRef(1);
  const dragging = useRef<string | null>(null);
  const w = size.width;

  useEffect(() => {
    if (view !== 'graph' || w <= 0) return;
    bodies.current = initBodies(nodes, w, height);
    alpha.current = 1;
    if (motionReduced()) {
      settle(bodies.current, links, w, height);
      tick((n) => n + 1);
      return;
    }
    let raf = 0;
    const loop = () => {
      const k = step(bodies.current, links, w, height, alpha.current);
      alpha.current = Math.max(0.02, alpha.current * 0.985);
      tick((n) => n + 1);
      if (k > 0.01 || dragging.current) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [nodes, links, w, height, view]);

  // Read every render: the bodies are created in the effect above and move on each tick.
  const pos = new Map(bodies.current.map((b) => [b.id, b]));
  const near = hot ? new Set([hot, ...neighbours(links, hot)]) : null;
  const rows = nodes.map((n) => ({
    name: n.label,
    links: neighbours(links, n.id).length,
    linked: neighbours(links, n.id)
      .map((id) => nodes.find((x) => x.id === id)?.label ?? id)
      .join(', '),
  }));

  const move = (e: React.PointerEvent, id: string) => {
    if (dragging.current !== id) return;
    const r = ref.current?.getBoundingClientRect();
    const b = bodies.current.find((x) => x.id === id);
    if (!r || !b) return;
    b.x = e.clientX - r.left;
    b.y = e.clientY - r.top;
    alpha.current = Math.max(alpha.current, 0.3);
  };

  const toggle =
    'apc-focus inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[var(--ap-text)]';
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-2 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3"
    >
      <div className="flex items-center justify-between">
        <h3 className="m-0 text-sm font-medium text-[var(--ap-text)]">{title}</h3>
        <div
          role="radiogroup"
          aria-label={t('Charts.ForceGraph.View.Label')}
          className="inline-flex gap-1"
        >
          {(['graph', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              className={toggle}
              style={{ background: view === v ? 'var(--ap-border)' : 'transparent' }}
              onClick={() => setView(v)}
            >
              {v === 'graph' ? (
                <Network size={13} aria-hidden="true" />
              ) : (
                <List size={13} aria-hidden="true" />
              )}
              {v === 'graph'
                ? t('Charts.ForceGraph.Graph.Label')
                : t('Charts.ForceGraph.List.Label')}
            </button>
          ))}
        </div>
      </div>
      {view === 'list' ? (
        <DataTable
          caption={t('Charts.ForceGraph.Table.Caption', { title })}
          columns={[
            { key: 'name', label: t('Charts.ForceGraph.Table.Node.Label') },
            { key: 'links', label: t('Charts.ForceGraph.Table.Links.Label'), numeric: true },
            { key: 'linked', label: t('Charts.ForceGraph.Table.LinkedTo.Label') },
          ]}
          rows={rows}
        />
      ) : (
        <div ref={ref} className="relative w-full" style={{ height }}>
          {w > 0 && (
            <svg
              className="apc-svg block"
              width={w}
              height={height}
              role="group"
              aria-label={title}
            >
              {links.map((l) => {
                const a = pos.get(l.source);
                const b = pos.get(l.target);
                if (!a || !b) return null;
                const dim = near && !(near.has(l.source) && near.has(l.target));
                return (
                  <line
                    key={`${l.source}-${l.target}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="var(--ap-chart-axis)"
                    strokeWidth={1.5}
                    opacity={dim ? 0.25 : 1}
                  />
                );
              })}
              {nodes.map((n) => {
                const b = pos.get(n.id);
                if (!b) return null;
                const dim = near && !near.has(n.id);
                const deg = neighbours(links, n.id).length;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${b.x} ${b.y})`}
                    tabIndex={0}
                    role="button"
                    aria-label={t('Charts.ForceGraph.Node.Label', {
                      label: n.label,
                      count: deg,
                    })}
                    className="apc-focus"
                    opacity={dim ? 0.3 : hot ? 1 : compare.opacity(n.id)}
                    aria-pressed={compare.has(n.id)}
                    onClick={(e) => {
                      const moved = Math.hypot(
                        e.clientX - press.current.x,
                        e.clientY - press.current.y,
                      );
                      if (moved < 5) compare.toggle(n.id);
                    }}
                    onKeyDown={(e) => {
                      compare.key(e, n.id);
                    }}
                    onPointerEnter={() => setHot(n.id)}
                    onPointerLeave={() => dragging.current !== n.id && setHot(null)}
                    onFocus={() => setHot(n.id)}
                    onBlur={() => setHot(null)}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragging.current = n.id;
                      press.current = { x: e.clientX, y: e.clientY };
                      b.fixed = true;
                    }}
                    onPointerMove={(e) => move(e, n.id)}
                    onPointerUp={() => {
                      dragging.current = null;
                      b.fixed = false;
                    }}
                  >
                    <circle
                      r={6 + Math.min(8, deg * 1.5)}
                      fill={seriesColor(n.group ?? 0)}
                      stroke={compare.has(n.id) ? 'var(--ap-text)' : 'var(--ap-surface)'}
                      strokeWidth={2}
                    />
                    <text y={-12 - Math.min(8, deg * 1.5)} textAnchor="middle" className="apc-ink">
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      )}
      <ComparePanel
        compare={compare}
        items={nodes.map((n) => ({
          id: n.id,
          label: n.label,
          metrics: [
            {
              name: t('Charts.ForceGraph.Table.Links.Label'),
              value: neighbours(links, n.id).length,
            },
          ],
        }))}
      />
    </section>
  );
}

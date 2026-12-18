/**
 * MindMap.tsx: a mind map that lays out a topic and its branches from left to right.
 *
 * Context: a view of @blue-design/data for brainstorming and outlines. Nodes come from the app with the
 * parent each one hangs from, and the map turns them into a picture without anyone placing boxes.
 * What it implements: MindMap computes the positions with layoutMindMap (mindmap-model.ts), draws
 * the nodes and their connecting lines, and reports the node a user selects through onSelect.
 * Labels are passed in, so the text follows the app's language.
 * Gotcha: the layout is a pure function of the nodes, so the same data always draws the same map.
 */
import { useMemo } from 'react';
import { useDataT } from './catalog';
import { layoutMindMap, type MindNode } from './mindmap-model';

export interface MindMapLabels {
  title: string;
  empty: string;
}

export interface MindMapProps {
  nodes: MindNode[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  labels?: MindMapLabels;
}

const NODE_W = 160;
const NODE_H = 32;
const PAD = 12;

/** Left-to-right mind map: a node per topic, joined to its parent by a curve. */
export function MindMap({ nodes, selectedId, onSelect, labels: labelsProp }: MindMapProps) {
  const t = useDataT();
  const labels = labelsProp ?? { title: t('Data.MindMap.Title'), empty: t('Data.MindMap.Empty') };
  const placed = useMemo(() => layoutMindMap(nodes), [nodes]);
  if (placed.length === 0) {
    return <p className="text-sm text-muted">{labels.empty}</p>;
  }
  const byId = new Map(placed.map((p) => [p.id, p]));
  const width = Math.max(...placed.map((p) => p.x)) + NODE_W + PAD * 2;
  const height = Math.max(...placed.map((p) => p.y)) + NODE_H + PAD * 2;
  return (
    <section aria-label={labels.title} className="text-fg">
      <div className="overflow-auto rounded-blue-design border border-line bg-panel">
        <div className="relative" style={{ width, height, minWidth: '100%' }}>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            width={width}
            height={height}
          >
            {placed.map((p) => {
              const parent = p.parent ? byId.get(p.parent) : undefined;
              if (!parent) return null;
              const x1 = parent.x + NODE_W + PAD;
              const y1 = parent.y + NODE_H / 2 + PAD;
              const x2 = p.x + PAD;
              const y2 = p.y + NODE_H / 2 + PAD;
              const mid = (x1 + x2) / 2;
              return (
                <path
                  key={`${parent.id}-${p.id}`}
                  d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                  fill="none"
                  stroke="currentColor"
                  className="text-line"
                  strokeWidth={2}
                />
              );
            })}
          </svg>
          {placed.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={selectedId === p.id}
              onClick={() => onSelect?.(p.id)}
              className={`absolute truncate rounded-blue-design border px-3 text-start text-sm hover:bg-acc/10 ${
                selectedId === p.id ? 'border-acc bg-acc/15' : 'border-line bg-bg'
              }`}
              style={{
                left: p.x + PAD,
                top: p.y + PAD,
                width: NODE_W,
                height: NODE_H,
              }}
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

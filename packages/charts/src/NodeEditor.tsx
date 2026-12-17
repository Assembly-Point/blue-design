/**
 * NodeEditor.tsx: a visual node editor where the user wires boxes together by their pins.
 *
 * Context: the builder-style tool of @apds/charts, for flows such as "source feeds process feeds
 * output". Apps use it where people compose logic visually instead of writing it.
 * What it implements: nodes with input and output pins, wires drawn as curves, drag to move,
 * pan and zoom (through ZoomPan and zoom.ts), a minimap, and undo and redo. Rules live in
 * graphModel.ts: connect refuses a link that would make a loop (wouldCycle) and explains why,
 * and every change is committed to a history so undo always works.
 * Why the model is separate: the rules are pure functions, so they are tested without the canvas.
 * Gotcha: at small zoom levels labels fade out (detailAt), so the editor shows dots, then titles,
 * then full nodes as the user zooms in. EditorTone picks a calm or coloured look per kind.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { Maximize2, Redo2, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  bounds,
  commit,
  connect,
  detailAt,
  fitView,
  type GNode,
  type Graph,
  history,
  type Kind,
  moveNode,
  NODE_W,
  nodeHeight,
  type PinRef,
  pinPos,
  redo,
  removeEdge,
  removeNodes,
  undo,
  wirePath,
} from './graphModel';
import { useResizeObserver } from './hooks';
import { seriesColor } from './palette';
import { ZoomPan } from './ZoomPan';
import { type View, zoomAt } from './zoom';

const KIND_COLOR: Record<Kind, string> = {
  source: seriesColor(0),
  process: seriesColor(2),
  output: seriesColor(1),
};

const HEAD_H = 26;

export type EditorTone = 'calm' | 'colored';

function Minimap({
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
      aria-label="Minimap. Click to move the view."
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

/**
 * Node graph viewer/editor. Pan (drag), zoom (Ctrl+wheel, pinch, + / -), pins and wires,
 * minimap, loop-safe connections, semantic zoom (dot, title, full) and undo/redo.
 * Keyboard: Tab between nodes and pins, Enter on an output then an input to wire, Delete removes,
 * Ctrl+Z / Ctrl+Y history. `readOnly` makes it a viewer.
 */
export function NodeEditor({
  initial,
  tone = 'calm',
  readOnly = false,
  height = 360,
  onChange,
}: {
  initial: Graph;
  tone?: EditorTone;
  readOnly?: boolean;
  height?: number;
  onChange?: (g: Graph) => void;
}) {
  const [hist, setHist] = useState(() => history(initial));
  const g = hist.present;
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [sel, setSel] = useState<string | null>(null);
  const [selEdge, setSelEdge] = useState<string | null>(null);
  const [pending, setPending] = useState<PinRef | null>(null);
  const [msg, setMsg] = useState('');
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; g0: Graph } | null>(null);
  const [wireTo, setWireTo] = useState<{ x: number; y: number } | null>(null);
  const fitted = useRef(false);
  const dragStart = useRef({ px: 0, py: 0 });
  const change = (next: Graph) => {
    setHist((h) => commit(h, next));
    onChange?.(next);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: fit once when first measured
  useEffect(() => {
    if (size.width > 0 && !fitted.current) {
      fitted.current = true;
      setView(fitView(g.nodes, size.width, height));
    }
  }, [size.width]);

  const detail = detailAt(view.k);
  const byId = useMemo(() => new Map(g.nodes.map((n) => [n.id, n])), [g.nodes]);
  const toWorld = (cx: number, cy: number) => {
    const r = ref.current?.getBoundingClientRect();
    return {
      x: (cx - (r?.left ?? 0) - view.x) / view.k,
      y: (cy - (r?.top ?? 0) - view.y) / view.k,
    };
  };
  const colorOf = (n: GNode) => (tone === 'colored' ? KIND_COLOR[n.kind] : 'var(--ap-text-muted)');

  const tryConnect = (from: PinRef, to: PinRef) => {
    const r = connect(g, from, to, `e${Date.now().toString(36)}`);
    if (r.ok) {
      change(r.graph);
      setMsg('Connected');
    } else setMsg(r.reason);
    setPending(null);
    setWireTo(null);
  };
  const del = () => {
    if (readOnly) return;
    if (selEdge) change(removeEdge(g, selEdge));
    else if (sel) change(removeNodes(g, new Set([sel])));
    setSel(null);
    setSelEdge(null);
  };
  const doUndo = () => {
    setHist(undo);
    onChange?.(undo(hist).present);
  };
  const doRedo = () => {
    setHist(redo);
    onChange?.(redo(hist).present);
  };
  const zoomBy = (f: number) => setView((v) => zoomAt(v, size.width / 2, height / 2, f));
  const fit = () => setView(fitView(g.nodes, size.width, height));

  const live = drag ? drag.g0 : g;
  const nodes = drag
    ? live.nodes.map((n) => (n.id === drag.id ? { ...n, x: drag.dx, y: drag.dy } : n))
    : g.nodes;
  const nodeById = (id: string) => (drag ? nodes.find((n) => n.id === id) : byId.get(id));

  const btn =
    'apc-focus inline-flex h-7 w-7 items-center justify-center rounded text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1" role="toolbar" aria-label="Graph tools">
        {!readOnly && (
          <>
            <button
              type="button"
              className={btn}
              aria-label="Undo"
              disabled={!hist.past.length}
              onClick={doUndo}
            >
              <Undo2 size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={btn}
              aria-label="Redo"
              disabled={!hist.future.length}
              onClick={doRedo}
            >
              <Redo2 size={15} aria-hidden="true" />
            </button>
          </>
        )}
        <button type="button" className={btn} aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
          <ZoomIn size={15} aria-hidden="true" />
        </button>
        <button type="button" className={btn} aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
          <ZoomOut size={15} aria-hidden="true" />
        </button>
        <button type="button" className={btn} aria-label="Fit to view" onClick={fit}>
          <Maximize2 size={15} aria-hidden="true" />
        </button>
        <span role="status" className="ml-2 text-xs text-[var(--ap-text-muted)]">
          {pending ? 'Pick an input pin to finish the wire (Esc cancels)' : msg}
        </span>
      </div>
      <ZoomPan
        label="Node graph"
        zoomed
        className="overflow-hidden rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-bg)]"
        onZoom={(f, ax, ay) => setView((v) => zoomAt(v, ax * size.width, ay * height, f))}
        onPan={(dx, dy) =>
          setView((v) => ({ ...v, x: v.x - dx * size.width, y: v.y - dy * height }))
        }
        onReset={fit}
        onKey={(e) => {
          const mod = e.ctrlKey || e.metaKey;
          const k = e.key.toLowerCase();
          if (e.key === 'Delete' || e.key === 'Backspace') {
            del();
            return true;
          }
          if (e.key === 'Escape') {
            setPending(null);
            setWireTo(null);
            return true;
          }
          if (mod && !readOnly && (k === 'z' || k === 'y')) {
            if (k === 'z') doUndo();
            else doRedo();
            return true;
          }
          return false;
        }}
      >
        <div ref={ref} className="relative w-full" style={{ height }}>
          {size.width > 0 && (
            <svg
              className="apc-svg block select-none"
              width={size.width}
              height={height}
              role="group"
              aria-label={`${g.nodes.length} nodes, ${g.edges.length} wires`}
              onPointerDown={() => {
                setSel(null);
                setSelEdge(null);
              }}
              onPointerMove={(e) => pending && setWireTo(toWorld(e.clientX, e.clientY))}
              onPointerUp={() => {
                setPending(null);
                setWireTo(null);
              }}
            >
              <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
                {g.edges.map((e) => {
                  const a = nodeById(e.from.node);
                  const b = nodeById(e.to.node);
                  if (!a || !b) return null;
                  const d = wirePath(pinPos(a, 'out', e.from.pin), pinPos(b, 'in', e.to.pin));
                  const on = selEdge === e.id;
                  return (
                    <g key={e.id}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          on
                            ? 'var(--ap-accent)'
                            : tone === 'colored'
                              ? KIND_COLOR[a.kind]
                              : 'var(--ap-text-muted)'
                        }
                        strokeWidth={(on ? 3 : 2) / Math.max(0.6, view.k)}
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={14 / view.k}
                        onPointerDown={(ev) => {
                          ev.stopPropagation();
                          setSelEdge(e.id);
                          setSel(null);
                        }}
                      />
                    </g>
                  );
                })}
                {pending && wireTo && nodeById(pending.node) && (
                  <path
                    d={wirePath(
                      pinPos(nodeById(pending.node) as GNode, 'out', pending.pin),
                      wireTo,
                    )}
                    fill="none"
                    stroke="var(--ap-accent)"
                    strokeDasharray="5 4"
                    strokeWidth={2 / view.k}
                  />
                )}
                {nodes.map((n) => {
                  const h = nodeHeight(n);
                  const on = sel === n.id;
                  if (detail === 'dot')
                    return (
                      <circle
                        key={n.id}
                        cx={n.x + NODE_W / 2}
                        cy={n.y + h / 2}
                        r={22}
                        fill={tone === 'colored' ? KIND_COLOR[n.kind] : 'var(--ap-text-muted)'}
                        stroke={on ? 'var(--ap-text)' : 'none'}
                        strokeWidth={3}
                        tabIndex={0}
                        aria-label={n.label}
                        className="apc-focus"
                        onPointerDown={(ev) => {
                          ev.stopPropagation();
                          setSel(n.id);
                        }}
                      />
                    );
                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x} ${n.y})`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${n.label}, ${n.kind}. ${n.inputs.length} inputs, ${n.outputs.length} outputs.`}
                      className="apc-focus"
                      onFocus={() => setSel(n.id)}
                      onPointerDown={(ev) => {
                        ev.stopPropagation();
                        setSel(n.id);
                        setSelEdge(null);
                        if (readOnly) return;
                        ev.currentTarget.setPointerCapture(ev.pointerId);
                        const start = toWorld(ev.clientX, ev.clientY);
                        setDrag({ id: n.id, dx: n.x, dy: n.y, g0: g });
                        dragStart.current = { px: start.x - n.x, py: start.y - n.y };
                      }}
                      onPointerMove={(ev) => {
                        if (!drag || drag.id !== n.id) return;
                        const w = toWorld(ev.clientX, ev.clientY);
                        setDrag({
                          ...drag,
                          dx: Math.round(w.x - dragStart.current.px),
                          dy: Math.round(w.y - dragStart.current.py),
                        });
                      }}
                      onPointerUp={() => {
                        if (drag && drag.id === n.id) {
                          if (drag.dx !== n.x || drag.dy !== n.y || drag.g0 !== g)
                            change(moveNode(drag.g0, n.id, drag.dx, drag.dy));
                          setDrag(null);
                        }
                      }}
                    >
                      <rect
                        width={NODE_W}
                        height={h}
                        rx={8}
                        fill="var(--ap-surface)"
                        stroke={on ? 'var(--ap-accent)' : 'var(--ap-border)'}
                        strokeWidth={on ? 2 : 1}
                      />
                      <path
                        d={`M0,${HEAD_H}V8Q0,0 8,0H${NODE_W - 8}Q${NODE_W},0 ${NODE_W},8V${HEAD_H}Z`}
                        fill={colorOf(n)}
                        opacity={tone === 'colored' ? 0.9 : 0.25}
                      />
                      <text
                        x={10}
                        y={17}
                        className="apc-ink"
                        style={{
                          fontWeight: 600,
                          fill: tone === 'colored' ? 'var(--ap-accent-text)' : undefined,
                        }}
                      >
                        {n.label}
                      </text>
                      {detail === 'full' &&
                        n.inputs.map((p, i) => (
                          <text key={`i${p}`} x={12} y={HEAD_H + 8 + i * 18 + 9}>
                            {p}
                          </text>
                        ))}
                      {detail === 'full' &&
                        n.outputs.map((p, i) => (
                          <text
                            key={`o${p}`}
                            x={NODE_W - 12}
                            y={HEAD_H + 8 + i * 18 + 9}
                            textAnchor="end"
                          >
                            {p}
                          </text>
                        ))}
                      {n.inputs.map((p, i) => (
                        <circle
                          key={`ip${p}`}
                          cx={0}
                          cy={HEAD_H + i * 18 + 9}
                          r={6}
                          fill={pending ? 'var(--ap-accent)' : 'var(--ap-bg)'}
                          stroke="var(--ap-text-muted)"
                          strokeWidth={1.5}
                          tabIndex={readOnly ? -1 : 0}
                          role="button"
                          aria-label={`${n.label} input ${p}`}
                          className="apc-focus"
                          onPointerDown={(ev) => ev.stopPropagation()}
                          onPointerUp={() => pending && tryConnect(pending, { node: n.id, pin: i })}
                          onKeyDown={(ev) => {
                            if (ev.key === 'Enter' && pending) {
                              ev.stopPropagation();
                              tryConnect(pending, { node: n.id, pin: i });
                            }
                          }}
                        />
                      ))}
                      {n.outputs.map((p, i) => (
                        <circle
                          key={`op${p}`}
                          cx={NODE_W}
                          cy={HEAD_H + i * 18 + 9}
                          r={6}
                          fill={
                            pending?.node === n.id && pending.pin === i
                              ? 'var(--ap-accent)'
                              : 'var(--ap-text-muted)'
                          }
                          stroke="var(--ap-bg)"
                          strokeWidth={1.5}
                          tabIndex={readOnly ? -1 : 0}
                          role="button"
                          aria-label={`${n.label} output ${p}. Enter to start a wire.`}
                          className="apc-focus"
                          onPointerDown={(ev) => {
                            ev.stopPropagation();
                            if (readOnly) return;
                            setPending({ node: n.id, pin: i });
                            setWireTo(toWorld(ev.clientX, ev.clientY));
                          }}
                          onKeyDown={(ev) => {
                            if (ev.key === 'Enter' && !readOnly) {
                              ev.stopPropagation();
                              setPending({ node: n.id, pin: i });
                              setWireTo(pinPos(n, 'out', i));
                            }
                          }}
                        />
                      ))}
                    </g>
                  );
                })}
              </g>
            </svg>
          )}
          {size.width > 0 && (
            <Minimap
              graph={g}
              view={view}
              size={{ width: size.width, height }}
              onGo={(wx, wy) =>
                setView((v) => ({ ...v, x: size.width / 2 - wx * v.k, y: height / 2 - wy * v.k }))
              }
            />
          )}
        </div>
      </ZoomPan>
    </div>
  );
}

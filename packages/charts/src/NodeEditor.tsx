// biome-ignore-all lint/a11y/noStaticElementInteractions: wires and the canvas take right-click for their menus; their keys live on the pins and ZoomPan

import { SplitPane } from '@blue-design/ui';
import {
  Circle,
  CircleCheck,
  CircleX,
  Cog,
  Copy,
  Database,
  Flag,
  Loader,
  PanelBottomOpen,
  Plus,
  SkipForward,
  Trash2,
  TriangleAlert,
  Unlink,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type ChartsMsgKey, useT } from './catalog';
import { layoutGraph } from './graphLayout';
import {
  BODY_H,
  bounds,
  commit,
  connect,
  copySelection,
  detailAt,
  fitView,
  type GNode,
  type Graph,
  history,
  insertOnEdge,
  isBypassed,
  type Kind,
  type LibraryItem,
  moveNode,
  nodeHeight,
  nodeWidth,
  type PinRef,
  pasteGraph,
  pinPos,
  pinType,
  ROW,
  rectFromCorners,
  redo,
  removeEdge,
  removeNodes,
  restoreTo,
  selectInRect,
  setBypass,
  TITLE_X,
  typesMatch,
  undo,
  type ValidationIssue,
  validateGraph,
  wirePath,
} from './graphModel';
import { useResizeObserver } from './hooks';
import { NodeFileMenu } from './NodeFileMenu';
import { gridStyle } from './NodeGrid';
import { NodeInspector } from './NodeInspector';
import { AddNodePanel, ContextMenu, type MenuItem } from './NodeMenus';
import { HEAD_H, KIND_COLOR, Minimap } from './NodeMinimap';
import { NodeSheet, useNarrow } from './NodeSheet';
import { NodeToolbar } from './NodeToolbar';
import { issueLabelKey, type NodeRunStatus, statusColor, statusLabelKey } from './nodeStatus';
import { pinShapePath, refusalText, typeColor, typeName, typeShape } from './nodeStyle';
import { nodeTitle } from './nodeTitle';
import { RefusalPill } from './RefusalPill';
import { ZoomPan } from './ZoomPan';
import { type View, zoomAt } from './zoom';

export type EditorTone = 'calm' | 'colored';

const KIND_ICON: Record<Kind, typeof Database> = { source: Database, process: Cog, output: Flag };
const STATUS_ICON: Record<NodeRunStatus, typeof Circle> = {
  idle: Circle,
  running: Loader,
  done: CircleCheck,
  failed: CircleX,
};

/** What a right-click landed on. */
type MenuTarget =
  | { kind: 'canvas' }
  | { kind: 'node'; id: string }
  | { kind: 'edge'; id: string }
  | { kind: 'pin'; node: string; pin: number; side: 'in' | 'out' };

type Point = { x: number; y: number };

/**
 * Node graph viewer/editor. Pan (drag), zoom (Ctrl+wheel, pinch, + / -), pins and wires,
 * minimap, loop-safe connections, semantic zoom (dot, title, full) and undo/redo.
 * Keyboard: Tab between nodes and pins, Enter on an output then an input to wire, Delete removes,
 * Ctrl+Z / Ctrl+Y history, / adds a node from `library`. Right-click (or double-click the empty
 * canvas) opens the actions popups. `readOnly` makes it a viewer.
 */
export function NodeEditor({
  initial,
  tone = 'calm',
  readOnly = false,
  plainWheel = false,
  height = 360,
  library = [],
  issues,
  renderBody,
  onChange,
  onHistoryChange,
  restore,
  focus,
  command,
  status,
  inspector = false,
  onRun,
  onRunNode,
  onStop,
  runStatus = '',
}: {
  initial: Graph;
  tone?: EditorTone;
  readOnly?: boolean;
  /** The plain wheel zooms the graph instead of scrolling the page; Ctrl+wheel always zooms. */
  plainWheel?: boolean;
  height?: number;
  /** Kinds the add-node popup offers. Empty means the add action is disabled. */
  library?: LibraryItem[];
  /** Problems from validateGraph; a node with one shows a warning badge. */
  issues?: ValidationIssue[];
  /** Thumbnail or custom content for the node body. Replaces the preview line when given. */
  renderBody?: (n: GNode) => ReactNode;
  onChange?: (g: Graph) => void;
  /** Run state per node id. Shown as a coloured outline and a text label on the node. */
  status?: Record<string, NodeRunStatus>;
  /** Show a resizable side panel for the selected node. */
  inspector?: boolean;
  /** Run controls show only for the handlers given. */
  onRun?: () => void;
  onRunNode?: () => void;
  onStop?: () => void;
  /** Already translated run state, shown in the toolbar when no edit message is up. */
  runStatus?: string;
  /** Called with the snapshots before each undo step, so the app can show the history. */
  onHistoryChange?: (past: Graph[]) => void;
  /** Ask the editor to go back to the snapshot at `index`. A new `nonce` applies it once. */
  restore?: { index: number; nonce: number };
  /** Select the node `id` and centre it. A new `nonce` applies it again (the problems list uses this). */
  focus?: { id: string; nonce: number };
  /** Run an editor action from outside (the assistant's undo and tidy). A new `nonce` runs it once. */
  command?: { kind: 'tidy' | 'undo'; nonce: number };
}) {
  const t = useT();
  const [hist, setHist] = useState(() => history(initial));
  const g = hist.present;
  // Latest state and callbacks for the effects below, so they run only when their own input changes.
  const latest = useRef({ hist, onChange, onHistoryChange });
  latest.current = { hist, onChange, onHistoryChange };
  const appliedNonce = useRef(0);
  useEffect(() => {
    latest.current.onHistoryChange?.(hist.past);
  }, [hist.past]);
  useEffect(() => {
    if (!restore || restore.nonce === appliedNonce.current) return;
    appliedNonce.current = restore.nonce;
    const { hist: current, onChange: notify } = latest.current;
    const next = restoreTo(current, restore.index);
    if (next === current) return;
    setHist(next);
    notify?.(next.present);
  }, [restore]);
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const appliedFocus = useRef(0);
  useEffect(() => {
    if (!focus || focus.nonce === appliedFocus.current) return;
    appliedFocus.current = focus.nonce;
    const target = g.nodes.find((n) => n.id === focus.id);
    if (!target) return;
    setSel(new Set([target.id]));
    setSelEdge(null);
    // Centre the card, not its top-left corner: the middle of the card lands in the middle of the canvas.
    const cx = target.x + nodeWidth(target.label) / 2;
    const cy = target.y + nodeHeight(target) / 2;
    setView((v) => ({ ...v, x: size.width / 2 - cx * v.k, y: height / 2 - cy * v.k }));
  }, [focus, g, height, size.width]);
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [sel, setSel] = useState<Set<string>>(() => new Set());
  const [selEdge, setSelEdge] = useState<string | null>(null);
  /** Shift-drag rubber band on empty canvas; `base` is the selection it adds to. */
  const [marquee, setMarquee] = useState<{
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    base: Set<string>;
  } | null>(null);
  const clip = useRef<Graph | null>(null);
  const pasteCount = useRef(0);
  const [pending, setPending] = useState<PinRef | null>(null);
  /** Last action message, kept as a catalog key so it follows the language. */
  const [msg, setMsg] = useState<ChartsMsgKey | null>(null);
  /** A refused wire: its reason is drawn next to the pin it was dropped on, then fades. */
  const [refusal, setRefusal] = useState<{ node: string; pin: number; text: string } | null>(null);
  useEffect(() => {
    if (!refusal) return;
    const id = window.setTimeout(() => setRefusal(null), 6000);
    return () => window.clearTimeout(id);
  }, [refusal]);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; g0: Graph } | null>(null);
  const [wireTo, setWireTo] = useState<{ x: number; y: number } | null>(null);
  const fitted = useRef(false);
  const dragStart = useRef({ px: 0, py: 0 });
  const [menu, setMenu] = useState<(Point & { world: Point; target: MenuTarget }) | null>(null);
  const [adder, setAdder] = useState<(Point & { at: Point; onWire?: string }) | null>(null);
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
  /** Problems to show: the issues prop when given, else the validator's result for this graph. */
  const problems = useMemo(() => issues ?? validateGraph(g), [issues, g]);
  const issueByNode = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of problems) if (i.node) counts.set(i.node, (counts.get(i.node) ?? 0) + 1);
    return counts;
  }, [problems]);
  const byId = useMemo(() => new Map(g.nodes.map((n) => [n.id, n])), [g.nodes]);
  const toWorld = (cx: number, cy: number) => {
    const r = ref.current?.getBoundingClientRect();
    return {
      x: (cx - (r?.left ?? 0) - view.x) / view.k,
      y: (cy - (r?.top ?? 0) - view.y) / view.k,
    };
  };
  /** Pin rings: key `node:in|out:pin`. Node-level problems (no pin) ring the whole node. */
  const pinIssue = new Map<string, ValidationIssue>();
  const nodeIssue = new Map<string, ValidationIssue>();
  for (const i of problems) {
    if (i.node && i.pin !== undefined) pinIssue.set(`${i.node}:in:${i.pin}`, i);
    else if (i.node && (!nodeIssue.has(i.node) || i.level === 'error')) nodeIssue.set(i.node, i);
  }
  const ringOf = (i: ValidationIssue | undefined) =>
    i ? (i.level === 'error' ? 'var(--ap-danger)' : 'var(--ap-warn)') : undefined;
  /** The reason a pin or wire is flagged: the type names for a mismatch, else the issue label. */
  const issueText = (i: ValidationIssue | undefined) =>
    !i ? '' : i.params ? refusalText(i.params, t) : t(issueLabelKey(i.code));
  /** Data types used by the pins of this graph, for the legend (colour plus shape). */
  const typesInUse = useMemo(() => {
    const set = new Set<string>();
    for (const n of g.nodes) {
      for (const i of n.inputs.keys()) set.add(pinType(n, 'in', i));
      for (const i of n.outputs.keys()) set.add(pinType(n, 'out', i));
    }
    set.delete('any');
    return [...set].sort();
  }, [g]);
  const selNode = sel.size === 1 ? byId.get([...sel][0] ?? '') : undefined;
  const narrow = useNarrow();
  const [sheetOpen, setSheetOpen] = useState(false);
  const selId = selNode?.id;
  // Selecting a node on a phone opens its inspector sheet.
  useEffect(() => {
    if (narrow && selId) setSheetOpen(true);
  }, [selId, narrow]);
  const colorOf = (n: GNode) => (tone === 'colored' ? KIND_COLOR[n.kind] : 'var(--ap-text-muted)');

  const tryConnect = (from: PinRef, to: PinRef) => {
    const r = connect(g, from, to, `e${Date.now().toString(36)}`);
    if (r.ok) {
      change(r.graph);
      setRefusal(null);
      setMsg('Charts.NodeEditor.Status.Connected');
    } else if (r.params) {
      setRefusal({ node: to.node, pin: to.pin, text: refusalText(r.params, t) });
    } else setMsg(r.reasonKey);
    setPending(null);
    setWireTo(null);
  };
  const del = () => {
    if (readOnly) return;
    if (selEdge) change(removeEdge(g, selEdge));
    else if (sel.size) change(removeNodes(g, sel));
    setSel(new Set());
    setSelEdge(null);
  };
  /** Stores the selection in the editor's clipboard; returns false when nothing is selected. */
  const copy = () => {
    if (!sel.size) return false;
    clip.current = copySelection(g, sel);
    return true;
  };
  /** Pastes the clipboard offset from where it was copied and selects the new nodes. */
  const paste = (fromClip: Graph | null, offset = 24) => {
    if (readOnly || !fromClip || fromClip.nodes.length === 0) return;
    pasteCount.current += 1;
    const stamp = `${Date.now().toString(36)}${pasteCount.current}`;
    const r = pasteGraph(g, fromClip, offset, offset, (kind, i) => `${kind[0]}${stamp}_${i}`);
    change(r.graph);
    setSel(new Set(r.ids));
    setSelEdge(null);
  };
  const selectNode = (id: string, additive: boolean) => {
    setSelEdge(null);
    setSel((s) => {
      if (!additive) return s.has(id) && s.size > 1 ? s : new Set([id]);
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
  /** Tidy the graph as one undoable step, then fit it so the result is in view. */
  const doLayout = () => {
    const next = layoutGraph(g);
    if (next === g) return;
    change(next);
    setView(fitView(next.nodes, size.width, height));
  };

  // Commands from the app run once per nonce, through the latest handlers (kept in a ref).
  const appliedCommand = useRef(0);
  const commandHandlers = useRef({ undo: doUndo, tidy: doLayout });
  commandHandlers.current = { undo: doUndo, tidy: doLayout };
  useEffect(() => {
    if (!command || command.nonce === appliedCommand.current) return;
    appliedCommand.current = command.nonce;
    commandHandlers.current[command.kind]();
  }, [command]);

  const live = drag ? drag.g0 : g;
  const nodes = drag
    ? live.nodes.map((n) => (n.id === drag.id ? { ...n, x: drag.dx, y: drag.dy } : n))
    : g.nodes;
  const nodeById = (id: string) => (drag ? nodes.find((n) => n.id === id) : byId.get(id));

  const localPos = (cx: number, cy: number): Point => {
    const r = ref.current?.getBoundingClientRect();
    return { x: cx - (r?.left ?? 0), y: cy - (r?.top ?? 0) };
  };
  const openMenu = (
    ev: { clientX: number; clientY: number; preventDefault: () => void },
    target: MenuTarget,
  ) => {
    ev.preventDefault();
    if (readOnly) return;
    setAdder(null);
    setMenu({
      ...localPos(ev.clientX, ev.clientY),
      world: toWorld(ev.clientX, ev.clientY),
      target,
    });
  };
  const openAdderAt = (p: Point, at: Point, onWire?: string) => {
    setMenu(null);
    setAdder({ ...p, at, onWire });
  };
  const openAdderCenter = () => {
    const cx = size.width / 2;
    const cy = height / 2;
    openAdderAt({ x: cx, y: cy }, { x: (cx - view.x) / view.k, y: (cy - view.y) / view.k });
  };
  const edgeMid = (e: Graph['edges'][number]): Point | null => {
    const a = byId.get(e.from.node);
    const b = byId.get(e.to.node);
    if (!a || !b) return null;
    const p = pinPos(a, 'out', e.from.pin);
    const q = pinPos(b, 'in', e.to.pin);
    return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
  };
  const addNodeAt = (item: LibraryItem, at: Point, onWire?: string) => {
    const id = `n${Date.now().toString(36)}`;
    const node: GNode = {
      id,
      label: item.label,
      kind: item.kind,
      x: Math.round(at.x - nodeWidth(item.label) / 2),
      y: Math.round(at.y - HEAD_H),
      inputs: item.inputs,
      outputs: item.outputs,
    };
    setAdder(null);
    if (!onWire) {
      change({ ...g, nodes: [...g.nodes, node] });
      setMsg('Charts.NodeEditor.Status.Added');
      return;
    }
    const r = insertOnEdge(g, onWire, node, [`e${id}a`, `e${id}b`]);
    if (r.ok) {
      change(r.graph);
      setMsg('Charts.NodeEditor.Status.Added');
    } else setMsg(r.reasonKey);
  };
  const runMenu = (id: string) => {
    const m = menu;
    setMenu(null);
    if (!m || readOnly) return;
    const target = m.target;
    if (target.kind === 'canvas' && id === 'add') openAdderAt({ x: m.x, y: m.y }, m.world);
    if (target.kind === 'node') {
      const src = byId.get(target.id);
      if (!src) return;
      if (id === 'duplicate')
        change({
          ...g,
          nodes: [
            ...g.nodes,
            { ...src, id: `n${Date.now().toString(36)}`, x: src.x + 24, y: src.y + 24 },
          ],
        });
      if (id === 'bypass') change(setBypass(g, new Set([src.id]), !src.bypassed));
      if (id === 'delete') {
        change(removeNodes(g, new Set([src.id])));
        setSel(new Set());
      }
    }
    if (target.kind === 'edge') {
      const e = g.edges.find((x) => x.id === target.id);
      const mid = e && edgeMid(e);
      if (id === 'insert' && mid) openAdderAt({ x: m.x, y: m.y }, mid, target.id);
      if (id === 'deleteWire') change(removeEdge(g, target.id));
    }
    if (target.kind === 'pin' && id === 'disconnect') {
      const hit = (node: string, pin: number) => node === target.node && pin === target.pin;
      change({
        ...g,
        edges: g.edges.filter((e) =>
          target.side === 'out' ? !hit(e.from.node, e.from.pin) : !hit(e.to.node, e.to.pin),
        ),
      });
    }
  };
  const menuFor = (target: MenuTarget): MenuItem[] => {
    if (target.kind === 'canvas')
      return [
        {
          id: 'add',
          label: t('Charts.NodeEditor.Action.Add.Label'),
          icon: <Plus size={14} />,
          disabled: library.length === 0,
        },
      ];
    if (target.kind === 'node')
      return [
        {
          id: 'duplicate',
          label: t('Charts.NodeEditor.Action.Duplicate.Label'),
          icon: <Copy size={14} />,
        },
        {
          id: 'bypass',
          label: isBypassed(g, target.id)
            ? t('Charts.NodeEditor.Action.Unbypass.Label')
            : t('Charts.NodeEditor.Action.Bypass.Label'),
          icon: <SkipForward size={14} />,
        },
        {
          id: 'delete',
          label: t('Charts.NodeEditor.Action.Delete.Label'),
          icon: <Trash2 size={14} />,
          danger: true,
        },
      ];
    if (target.kind === 'edge')
      return [
        {
          id: 'insert',
          label: t('Charts.NodeEditor.Action.InsertOnWire.Label'),
          icon: <Plus size={14} />,
          disabled: library.length === 0,
        },
        {
          id: 'deleteWire',
          label: t('Charts.NodeEditor.Action.DeleteWire.Label'),
          icon: <Trash2 size={14} />,
          danger: true,
        },
      ];
    const wired = g.edges.some((e) =>
      target.side === 'out'
        ? e.from.node === target.node && e.from.pin === target.pin
        : e.to.node === target.node && e.to.pin === target.pin,
    );
    return [
      {
        id: 'disconnect',
        label: t('Charts.NodeEditor.Action.Disconnect.Label'),
        icon: <Unlink size={14} />,
        disabled: !wired,
      },
    ];
  };
  const menuLabelKey = (target: MenuTarget) =>
    target.kind === 'canvas'
      ? 'Charts.NodeEditor.Menu.Canvas.Label'
      : target.kind === 'node'
        ? 'Charts.NodeEditor.Menu.Node.Label'
        : target.kind === 'edge'
          ? 'Charts.NodeEditor.Menu.Wire.Label'
          : 'Charts.NodeEditor.Menu.Pin.Label';

  const canvas = (
    <div className="flex flex-col gap-1.5">
      <NodeToolbar
        {...{
          readOnly,
          onZoom: zoomBy,
          onFit: fit,
          onLayout: doLayout,
          onUndo: doUndo,
          onRedo: doRedo,
          onRun,
          onRunNode,
          onStop,
        }}
        canUndo={hist.past.length > 0}
        canRedo={hist.future.length > 0}
        status={pending ? t('Charts.NodeEditor.Status.Pending') : msg ? t(msg) : runStatus}
        leading={
          readOnly ? null : (
            <NodeFileMenu
              graph={g}
              hasSelection={sel.size > 0}
              canUndo={hist.past.length > 0}
              canRedo={hist.future.length > 0}
              onUndo={doUndo}
              onRedo={doRedo}
              onSelectAll={() => {
                setSel(new Set(g.nodes.map((n) => n.id)));
                setSelEdge(null);
              }}
              onDuplicate={() => sel.size && paste(copySelection(g, sel), 24)}
              onDelete={del}
              onReplace={(next) => {
                setSel(new Set());
                setSelEdge(null);
                change(next);
              }}
            />
          )
        }
      />
      {!readOnly && (
        <p className="hidden text-xs text-[var(--ap-text-muted)] sm:block">
          {t('Charts.NodeEditor.Shortcuts.Hint')}
        </p>
      )}
      <ZoomPan
        label={t('Charts.NodeEditor.Graph.Label')}
        zoomed
        plainWheel={plainWheel}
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
            setSel(new Set());
            setMenu(null);
            setAdder(null);
            return true;
          }
          if (mod && k === 'a') {
            setSel(new Set(g.nodes.map((n) => n.id)));
            setSelEdge(null);
            return true;
          }
          if (mod && (k === 'c' || k === 'd') && !readOnly) {
            // Ctrl+D duplicates the selection without touching the clipboard.
            if (k === 'c') copy();
            else if (sel.size) paste(copySelection(g, sel), 24);
            return true;
          }
          if (mod && k === 'v' && !readOnly) {
            paste(clip.current);
            return true;
          }
          // Ctrl+B bypasses the selection, the shortcut node tools such as ComfyUI use.
          if (mod && k === 'b' && !readOnly && sel.size) {
            change(setBypass(g, sel));
            return true;
          }
          if (e.key === '/' && !readOnly) {
            openAdderCenter();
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
        {typesInUse.length > 0 && (
          <ul
            aria-label={t('Charts.NodeEditor.Legend.Label')}
            className="m-0 mb-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-[var(--ap-text-muted)]"
          >
            {typesInUse.map((ty) => (
              <li key={ty} className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d={pinShapePath(typeShape(ty), 6, 6, 5)} fill={typeColor(ty)} />
                </svg>
                <span>{typeName(ty, t)}</span>
              </li>
            ))}
          </ul>
        )}
        <div ref={ref} className="relative w-full" style={{ height, ...gridStyle(view) }}>
          {size.width > 0 && (
            <svg
              className="apc-svg block select-none"
              width={size.width}
              height={height}
              role="group"
              aria-label={t('Charts.NodeEditor.Summary.Label', {
                nodes: g.nodes.length,
                wires: g.edges.length,
              })}
              onPointerDown={(e) => {
                if (e.shiftKey && !readOnly) {
                  // Shift-drag on empty canvas draws a rubber band; plain drag still pans.
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const p = toWorld(e.clientX, e.clientY);
                  setSelEdge(null);
                  setMarquee({ x0: p.x, y0: p.y, x1: p.x, y1: p.y, base: new Set(sel) });
                  return;
                }
                setSel(new Set());
                setSelEdge(null);
                setMenu(null);
                setAdder(null);
              }}
              onDoubleClick={(e) => {
                if (readOnly || e.target !== e.currentTarget) return;
                openAdderAt(localPos(e.clientX, e.clientY), toWorld(e.clientX, e.clientY));
              }}
              onContextMenu={(e) => openMenu(e, { kind: 'canvas' })}
              onPointerMove={(e) => {
                if (marquee) {
                  const p = toWorld(e.clientX, e.clientY);
                  const r = rectFromCorners(marquee.x0, marquee.y0, p.x, p.y);
                  setMarquee({ ...marquee, x1: p.x, y1: p.y });
                  setSel(new Set([...marquee.base, ...selectInRect(g.nodes, r)]));
                  return;
                }
                if (pending) setWireTo(toWorld(e.clientX, e.clientY));
              }}
              onPointerUp={() => {
                setMarquee(null);
                setPending(null);
                setWireTo(null);
              }}
            >
              <defs>
                {(Object.keys(KIND_COLOR) as Kind[]).map((kind) => (
                  <linearGradient key={kind} id={`apc-head-${kind}`} x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor={KIND_COLOR[kind]} stopOpacity={0.55} />
                    <stop offset="1" stopColor={KIND_COLOR[kind]} stopOpacity={0.06} />
                  </linearGradient>
                ))}
              </defs>
              <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
                {(g.groups ?? []).map((grp) => {
                  const members = g.nodes.filter((n) => grp.members.includes(n.id));
                  if (members.length === 0) return null;
                  const bb = bounds(members);
                  const pad = 16;
                  return (
                    <g key={grp.id}>
                      <rect
                        x={bb.x - pad}
                        y={bb.y - pad - 22}
                        width={bb.w + pad * 2}
                        height={bb.h + pad * 2 + 22}
                        rx={10}
                        fill="var(--ap-accent)"
                        fillOpacity={0.06}
                        stroke="var(--ap-border)"
                        strokeDasharray={6 / view.k}
                        strokeWidth={1 / view.k}
                      />
                      <text
                        x={bb.x - pad + 8}
                        y={bb.y - pad - 8}
                        fontSize={12 / view.k}
                        fill="var(--ap-text-muted)"
                      >
                        {grp.label}
                      </text>
                    </g>
                  );
                })}
                {g.edges.map((e) => {
                  const a = nodeById(e.from.node);
                  const b = nodeById(e.to.node);
                  if (!a || !b) return null;
                  const d = wirePath(pinPos(a, 'out', e.from.pin), pinPos(b, 'in', e.to.pin));
                  const on = selEdge === e.id;
                  const sent = pinType(a, 'out', e.from.pin);
                  const broken = !typesMatch(sent, pinType(b, 'in', e.to.pin));
                  return (
                    <g key={e.id}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          on ? 'var(--ap-accent)' : broken ? 'var(--ap-danger)' : typeColor(sent)
                        }
                        strokeWidth={(on ? 3 : 2) / Math.max(0.6, view.k)}
                        strokeDasharray={broken ? '6 4' : undefined}
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={14 / view.k}
                        onPointerDown={(ev) => {
                          ev.stopPropagation();
                          setSelEdge(e.id);
                          setSel(new Set());
                        }}
                        onContextMenu={(ev) => {
                          ev.stopPropagation();
                          setSelEdge(e.id);
                          openMenu(ev, { kind: 'edge', id: e.id });
                        }}
                      />
                    </g>
                  );
                })}
                {refusal && nodeById(refusal.node) && (
                  <RefusalPill
                    at={pinPos(nodeById(refusal.node) as GNode, 'in', refusal.pin)}
                    text={refusal.text}
                    k={view.k}
                  />
                )}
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
                {marquee && (
                  <rect
                    x={Math.min(marquee.x0, marquee.x1)}
                    y={Math.min(marquee.y0, marquee.y1)}
                    width={Math.abs(marquee.x1 - marquee.x0)}
                    height={Math.abs(marquee.y1 - marquee.y0)}
                    fill="var(--ap-accent)"
                    fillOpacity={0.12}
                    stroke="var(--ap-accent)"
                    strokeWidth={1 / view.k}
                  />
                )}
                {nodes.map((n) => {
                  const h = nodeHeight(n);
                  const cardW = nodeWidth(n.label);
                  const on = sel.has(n.id);
                  if (detail === 'dot')
                    return (
                      <circle
                        key={n.id}
                        cx={n.x + cardW / 2}
                        cy={n.y + h / 2}
                        r={22}
                        fill={tone === 'colored' ? KIND_COLOR[n.kind] : 'var(--ap-text-muted)'}
                        stroke={on ? 'var(--ap-text)' : 'none'}
                        strokeWidth={3}
                        tabIndex={0}
                        aria-label={n.label}
                        className="apc-focus"
                        onContextMenu={(ev) => {
                          ev.stopPropagation();
                          setSel(new Set([n.id]));
                          openMenu(ev, { kind: 'node', id: n.id });
                        }}
                        onPointerDown={(ev) => {
                          ev.stopPropagation();
                          selectNode(n.id, ev.shiftKey);
                        }}
                      />
                    );
                  const KindIcon = KIND_ICON[n.kind];
                  const runStatus = status?.[n.id] ?? n.status ?? 'idle';
                  const StatusIcon = STATUS_ICON[runStatus];
                  const issueCount = issueByNode.get(n.id) ?? 0;
                  return (
                    // A node holds its pins, and each pin is a control, so the node is a group rather than a button.
                    // biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: the pins inside are the controls; a button role would hide them
                    <g
                      key={n.id}
                      transform={`translate(${n.x} ${n.y})`}
                      // Bypassed: faded, so the eye reads it as "not part of the run" but it stays editable.
                      opacity={isBypassed(g, n.id) ? 0.45 : undefined}
                      data-bypassed={isBypassed(g, n.id) || undefined}
                      tabIndex={0}
                      role="group"
                      aria-label={t('Charts.NodeEditor.Node.Label', {
                        label: n.label,
                        kind: n.kind,
                        inputs: n.inputs.length,
                        outputs: n.outputs.length,
                      })}
                      className="apc-focus"
                      onFocus={() => setSel(new Set([n.id]))}
                      onContextMenu={(ev) => {
                        ev.stopPropagation();
                        setSel(new Set([n.id]));
                        openMenu(ev, { kind: 'node', id: n.id });
                      }}
                      onPointerDown={(ev) => {
                        ev.stopPropagation();
                        selectNode(n.id, ev.shiftKey);
                        if (ev.shiftKey || readOnly) return;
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
                        width={cardW}
                        height={h}
                        rx={8}
                        fill="var(--ap-surface)"
                        stroke={
                          ringOf(nodeIssue.get(n.id)) ??
                          (status?.[n.id] === 'failed'
                            ? statusColor('failed')
                            : on
                              ? 'var(--ap-accent)'
                              : 'var(--ap-border)')
                        }
                        strokeWidth={
                          on || nodeIssue.has(n.id) || status?.[n.id] === 'failed' ? 2 : 1
                        }
                      />
                      <path
                        d={`M0,${HEAD_H}V10Q0,0 10,0H${cardW - 10}Q${cardW},0 ${cardW},10V${HEAD_H}Z`}
                        fill={tone === 'colored' ? `url(#apc-head-${n.kind})` : 'var(--ap-border)'}
                        opacity={tone === 'colored' ? 1 : 0.35}
                      />
                      <line
                        x1={0}
                        x2={cardW}
                        y1={HEAD_H}
                        y2={HEAD_H}
                        stroke="var(--ap-border)"
                        strokeWidth={1}
                      />
                      <rect
                        x={8}
                        y={(HEAD_H - 22) / 2}
                        width={22}
                        height={22}
                        rx={6}
                        fill={colorOf(n)}
                        opacity={0.22}
                      />
                      <foreignObject
                        x={11}
                        y={(HEAD_H - 16) / 2}
                        width={16}
                        height={16}
                        pointerEvents="none"
                      >
                        <KindIcon size={16} color={colorOf(n)} aria-hidden="true" />
                      </foreignObject>
                      <text
                        x={TITLE_X}
                        y={HEAD_H / 2 + 4.5}
                        className="apc-ink"
                        style={{
                          fontWeight: 700,
                          fontSize: 13,
                          fill: 'var(--ap-text)',
                        }}
                      >
                        {nodeTitle(n.label, cardW)}
                      </text>
                      <circle
                        cx={cardW - 14}
                        cy={HEAD_H / 2}
                        r={4.5}
                        fill={statusColor(runStatus)}
                        className={runStatus === 'running' ? 'apc-pulse' : undefined}
                      >
                        <title>{t(statusLabelKey(runStatus))}</title>
                      </circle>
                      {n.inputs.map((p, i) => (
                        <text
                          key={`i${p}`}
                          x={16}
                          y={HEAD_H + i * ROW + ROW / 2 + 4}
                          fontSize={11.5}
                          fill="var(--ap-text-muted)"
                        >
                          {p}
                        </text>
                      ))}
                      {n.outputs.map((p, i) => (
                        <text
                          key={`o${p}`}
                          x={cardW - 16}
                          y={HEAD_H + i * ROW + ROW / 2 + 4}
                          fontSize={11.5}
                          fill="var(--ap-text-muted)"
                          textAnchor="end"
                        >
                          {p}
                        </text>
                      ))}
                      {n.inputs.map((p, i) => (
                        <path
                          key={`ip${p}`}
                          d={pinShapePath(
                            typeShape(pinType(n, 'in', i)),
                            0,
                            HEAD_H + i * ROW + ROW / 2,
                            6.5,
                          )}
                          fill={pending ? 'var(--ap-accent)' : typeColor(pinType(n, 'in', i))}
                          stroke={ringOf(pinIssue.get(`${n.id}:in:${i}`)) ?? 'var(--ap-bg)'}
                          strokeWidth={pinIssue.has(`${n.id}:in:${i}`) ? 3 : 1.5}
                          tabIndex={readOnly ? -1 : 0}
                          role="button"
                          onContextMenu={(ev) => {
                            ev.stopPropagation();
                            openMenu(ev, { kind: 'pin', node: n.id, pin: i, side: 'in' });
                          }}
                          aria-label={t('Charts.NodeEditor.Pin.Input.Label', {
                            node: n.label,
                            pin: p,
                          })}
                          className="apc-focus"
                          onPointerDown={(ev) => ev.stopPropagation()}
                          onPointerUp={() => pending && tryConnect(pending, { node: n.id, pin: i })}
                          onKeyDown={(ev) => {
                            if (ev.key === 'Enter' && pending) {
                              ev.stopPropagation();
                              tryConnect(pending, { node: n.id, pin: i });
                            }
                          }}
                        >
                          {pinIssue.has(`${n.id}:in:${i}`) && (
                            <title>{issueText(pinIssue.get(`${n.id}:in:${i}`))}</title>
                          )}
                        </path>
                      ))}
                      {n.outputs.map((p, i) => (
                        <path
                          key={`op${p}`}
                          d={pinShapePath(
                            typeShape(pinType(n, 'out', i)),
                            cardW,
                            HEAD_H + i * ROW + ROW / 2,
                            6.5,
                          )}
                          fill={
                            pending?.node === n.id && pending.pin === i
                              ? 'var(--ap-accent)'
                              : typeColor(pinType(n, 'out', i))
                          }
                          stroke="var(--ap-bg)"
                          strokeWidth={1.5}
                          tabIndex={readOnly ? -1 : 0}
                          role="button"
                          onContextMenu={(ev) => {
                            ev.stopPropagation();
                            openMenu(ev, { kind: 'pin', node: n.id, pin: i, side: 'out' });
                          }}
                          aria-label={t('Charts.NodeEditor.Pin.Output.Label', {
                            node: n.label,
                            pin: p,
                          })}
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
                      <line
                        x1={0}
                        x2={cardW}
                        y1={h - BODY_H}
                        y2={h - BODY_H}
                        stroke="var(--ap-border)"
                        strokeWidth={1}
                      />
                      {renderBody ? (
                        <foreignObject
                          x={8}
                          y={h - BODY_H + 4}
                          width={cardW - 16}
                          height={BODY_H - 26}
                        >
                          {renderBody(n)}
                        </foreignObject>
                      ) : (
                        n.preview && (
                          <text
                            x={10}
                            y={h - BODY_H + 16}
                            fontSize={10.5}
                            fill="var(--ap-text-muted)"
                          >
                            {n.preview}
                          </text>
                        )
                      )}
                      <g transform={`translate(8 ${h - 21})`}>
                        <rect
                          width={80}
                          height={15}
                          rx={7.5}
                          fill={statusColor(runStatus)}
                          fillOpacity={0.15}
                        />
                        <foreignObject x={3} y={1.5} width={12} height={12} pointerEvents="none">
                          <StatusIcon
                            size={12}
                            color={statusColor(runStatus)}
                            className={runStatus === 'running' ? 'apc-spin' : undefined}
                            aria-hidden="true"
                          />
                        </foreignObject>
                        <text x={19} y={11} fontSize={10} fill={statusColor(runStatus)}>
                          {t(statusLabelKey(runStatus))}
                        </text>
                      </g>
                      {issueCount > 0 && (
                        <g transform={`translate(${cardW - 8} -8)`}>
                          <title>{t('Charts.NodeEditor.Issue.Count', { count: issueCount })}</title>
                          <circle
                            r={9}
                            fill="var(--ap-danger)"
                            stroke="var(--ap-bg)"
                            strokeWidth={2}
                          />
                          <foreignObject x={-6} y={-6} width={12} height={12} pointerEvents="none">
                            <TriangleAlert size={12} color="var(--ap-bg)" aria-hidden="true" />
                          </foreignObject>
                        </g>
                      )}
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
          {menu && (
            <ContextMenu
              x={menu.x}
              y={menu.y}
              label={t(menuLabelKey(menu.target))}
              items={menuFor(menu.target)}
              onPick={runMenu}
              onClose={() => setMenu(null)}
            />
          )}
          {adder && (
            <AddNodePanel
              x={adder.x}
              y={adder.y}
              library={library}
              onPick={(item) => addNodeAt(item, adder.at, adder.onWire)}
              onClose={() => setAdder(null)}
            />
          )}
        </div>
      </ZoomPan>
    </div>
  );
  // Same tree shape whether or not a node is selected, so the canvas is not remounted on select.
  if (!inspector) return canvas;
  const touchesSel = (i: ValidationIssue) =>
    selNode !== undefined &&
    (i.node === selNode.id ||
      g.edges.some(
        (e) => e.id === i.edge && (e.from.node === selNode.id || e.to.node === selNode.id),
      ));
  const inspectorBody = (
    <NodeInspector
      node={selNode}
      issues={problems.filter(touchesSel)}
      status={selNode ? status?.[selNode.id] : undefined}
    />
  );
  // Phones: the canvas takes the full width and the inspector opens as a bottom sheet.
  if (narrow)
    return (
      <div className="flex flex-col gap-1.5">
        {canvas}
        <div className="flex justify-end">
          <button
            type="button"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-transparent px-3 text-sm text-[var(--ap-text)]"
          >
            <PanelBottomOpen size={16} aria-hidden="true" />
            {t('Charts.NodeEditor.Inspector.Open')}
          </button>
        </div>
        <NodeSheet
          open={sheetOpen}
          title={t('Charts.NodeEditor.Inspector.Title')}
          onClose={() => setSheetOpen(false)}
        >
          {inspectorBody}
        </NodeSheet>
      </div>
    );
  return (
    <SplitPane
      id="node-editor-inspector"
      defaultSize={72}
      min={45}
      max={85}
      start={canvas}
      end={inspectorBody}
    />
  );
}

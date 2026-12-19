/**
 * Canvas.tsx: the page being built, drawn live in the centre of the builder.
 *
 * Where it lives: apps/builder/src, the stage between the Layers and Palette (left) and the
 * Inspector (right). It is the place where a designer sees the page as it will export.
 * Problem: a drop must land exactly where the designer points, with guides to line things up.
 * What it does: renders the project tree through the same registry definitions that export uses,
 * so what you see is what you get. It accepts drops from Palette (TYPE_MIME) and moves of existing
 * nodes (NODE_MIME), and draws snap guides from snap.ts while dragging.
 * Gotcha: NODE_MIME and TYPE_MIME are the drag payload keys shared with Palette and Layers, so
 * rename them in all three files at once. Each node sits in a Boundary, so one broken block
 * shows a placeholder instead of blanking the whole stage.
 */

import { ArrowDown, ArrowUp, Copy, Group, Maximize2, Minus, Plus, Trash2 } from 'lucide-react';
import {
  Component,
  createContext,
  type ErrorInfo,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useT } from './catalog';
import { type BNode, DEVICES, locate, type Pos } from './model';
import { getComponent, resolveProps } from './registry';
import { type Guide, insertionIndex, type Rect, snapRect } from './snap';
import { useBuilder } from './store';
import { ELEMENT_CSS, tokenVars } from './tokens';

export const NODE_MIME = 'application/x-ab-node';
export const TYPE_MIME = 'application/x-ab-type';

interface Drop {
  parentId: string | null;
  index: number;
  pos?: Pos;
  /** Rect to highlight, relative to the frame. */
  line?: Rect;
  box?: Rect;
  guides: Guide[];
}

/** The zoom of the page being drawn. Measuring code divides screen pixels by it to get page pixels. */
let Z = 1;
/** Room around the page, in screen pixels, so it can be panned well past its edges. */
const PAD = 160;

/** The block being dragged. ids lists the whole group when several free blocks move together. */
interface Dragging {
  id: string;
  pos: Pos;
  delta?: Pos;
  ids?: string[];
}

const DragCtx = createContext<Dragging | null>(null);

/** Two lists of rects are the same when every rect matches, so the overlays do not re-render needlessly. */
const sameRects = (a: Rect[], b: Rect[]) =>
  a.length === b.length && a.every((r, i) => sameRect(r, b[i] ?? null));

function BrokenNote({ type }: { type: string }) {
  const t = useT();
  return <div className="ab-missing">{t('Builder.Canvas.Broken.Error', { type })}</div>;
}

class Boundary extends Component<{ children: ReactNode; type: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: Error, info: ErrorInfo) {
    console.warn('[builder] component failed', e, info);
  }
  render() {
    return this.state.failed ? <BrokenNote type={this.props.type} /> : this.props.children;
  }
}

function NodeView({ node }: { node: BNode }) {
  const drag = useContext(DragCtx);
  const t = useT();
  if (node.hidden) return null;
  const def = getComponent(node.type);
  // A block dragged along with its group follows the primary block's offset.
  const offset = drag?.ids?.includes(node.id) && drag.id !== node.id ? drag.delta : undefined;
  const pos =
    drag?.id === node.id
      ? drag.pos
      : offset && node.pos
        ? { x: node.pos.x + offset.x, y: node.pos.y + offset.y }
        : node.pos;
  const kids = node.children.map((c) => <NodeView key={c.id} node={c} />);
  const content = def ? (
    <Boundary type={node.type}>
      {def.render(resolveProps(def, node.props), kids.length ? kids : undefined)}
    </Boundary>
  ) : (
    <div className="ab-missing">{t('Builder.Canvas.Missing.Error', { type: node.type })}</div>
  );
  return (
    <div
      data-node-id={node.id}
      data-container={def?.container ? 'true' : undefined}
      className={pos ? 'ap-abs' : undefined}
      data-sized={pos && (node.size?.w || node.size?.h) ? '' : undefined}
      style={
        pos
          ? { left: pos.x, top: pos.y, width: node.size?.w, height: node.size?.h }
          : { display: 'contents' }
      }
    >
      {content}
    </div>
  );
}

/** The visible box of a node wrapper (display:contents wrappers have none of their own). */
function boxEl(w: Element): Element {
  return getComputedStyle(w).display === 'contents' ? (w.firstElementChild ?? w) : w;
}

function relRect(el: Element, frame: Element): Rect {
  const r = el.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  return { x: (r.left - f.left) / Z, y: (r.top - f.top) / Z, w: r.width / Z, h: r.height / Z };
}

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h);

interface Props {
  onContextMenu: (id: string | null, x: number, y: number) => void;
}

export function Canvas({ onContextMenu }: Props) {
  const { project, device, selected, selection, select } = useBuilder();
  const t = useT();
  const frameRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [selRect, setSelRect] = useState<Rect | null>(null);
  /** Outlines of the selected blocks other than the primary one. */
  const [groupRects, setGroupRects] = useState<Rect[]>([]);
  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const [, setTick] = useState(0);
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const multi = selection.length > 1;

  const zoom = useBuilder((s) => s.zoom);
  Z = zoom;
  const stageRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ cx: number; cy: number; ux: number; uy: number } | null>(null);
  const glide = useRef(0);
  const autoFit = useRef(true);
  const [frameH, setFrameH] = useState(640);
  const [hand, setHand] = useState(false);
  const [panning, setPanning] = useState(false);

  /** Zooms about a screen point (the pointer, or the middle of the stage) so that point stays put. */
  const zoomTo = (next: number, cx?: number, cy?: number) => {
    autoFit.current = false;
    const st = stageRef.current;
    const f = frameRef.current;
    if (!st || !f) return useBuilder.getState().setZoom(next);
    const sr = st.getBoundingClientRect();
    const fr = f.getBoundingClientRect();
    const x = cx ?? sr.left + sr.width / 2;
    const y = cy ?? sr.top + sr.height / 2;
    anchor.current = { cx: x, cy: y, ux: (x - fr.left) / Z, uy: (y - fr.top) / Z };
    useBuilder.getState().setZoom(next);
  };
  /** Eases to a zoom level instead of jumping, so buttons and shortcuts feel fluid. */
  const glideTo = (target: number, cx?: number, cy?: number) => {
    cancelAnimationFrame(glide.current);
    const t = Math.min(4, Math.max(0.1, target));
    const step = () => {
      const z = useBuilder.getState().zoom;
      const next = Math.abs(t - z) < 0.004 ? t : z + (t - z) * 0.3;
      zoomTo(next, cx, cy);
      if (next !== t) glide.current = requestAnimationFrame(step);
    };
    step();
  };
  const fit = () => {
    const st = stageRef.current;
    if (!st) return;
    glideTo((st.clientWidth - 2 * 32) / DEVICES[useBuilder.getState().device]);
    requestAnimationFrame(() =>
      st.scrollTo({ left: (st.scrollWidth - st.clientWidth) / 2, top: 0 }),
    );
  };

  // A page wider than the stage opens fitted and centred: at 100% the desktop page starts off screen.
  // It follows the stage while the side panels settle, until the person zooms.
  useLayoutEffect(() => {
    const st = stageRef.current;
    if (!st || typeof ResizeObserver === 'undefined') return;
    autoFit.current = true;
    const ro = new ResizeObserver(() => {
      if (!autoFit.current || !st.clientWidth) return;
      const fitted = (st.clientWidth - 2 * 32) / DEVICES[device];
      useBuilder.getState().setZoom(Math.min(1, Math.max(0.1, fitted)));
      requestAnimationFrame(() => {
        const f = frameRef.current?.getBoundingClientRect();
        const s = st.getBoundingClientRect();
        if (f) st.scrollLeft += f.left + f.width / 2 - (s.left + s.width / 2);
      });
    });
    ro.observe(st);
    return () => ro.disconnect();
  }, [device]);

  // Keep the scroll so the point under the pointer does not move while zooming.
  useLayoutEffect(() => {
    const a = anchor.current;
    const st = stageRef.current;
    const f = frameRef.current;
    if (!a || !st || !f) return;
    anchor.current = null;
    const fr = f.getBoundingClientRect();
    st.scrollLeft += fr.left + a.ux * zoom - a.cx;
    st.scrollTop += fr.top + a.uy * zoom - a.cy;
  }, [zoom]);

  // The page height follows its content; the scroll area needs it to size the zoomed page.
  useLayoutEffect(() => {
    const f = frameRef.current;
    if (!f || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setFrameH(f.offsetHeight));
    ro.observe(f);
    return () => ro.disconnect();
  }, []);

  // Ctrl or pinch + wheel zooms at the pointer; plain wheel and trackpad swipes pan by scrolling.
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      cancelAnimationFrame(glide.current);
      const k = e.deltaMode === 1 ? 0.05 : 0.0035;
      zoomTo(Z * Math.exp(-e.deltaY * k), e.clientX, e.clientY);
    };
    st.addEventListener('wheel', onWheel, { passive: false });
    return () => st.removeEventListener('wheel', onWheel);
  });

  // Keyboard zoom comes from App as an event; Space turns the pointer into a hand to drag the page around.
  useEffect(() => {
    const onZoom = (e: Event) => {
      const how = (e as CustomEvent<string>).detail;
      const z = useBuilder.getState().zoom;
      if (how === 'in') glideTo(z * 1.25);
      else if (how === 'out') glideTo(z / 1.25);
      else if (how === 'reset') glideTo(1);
      else if (how === 'fit') fit();
    };
    const typing = (t: EventTarget | null) =>
      !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]');
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || typing(e.target)) return;
      e.preventDefault();
      setHand(true);
    };
    const up = (e: KeyboardEvent) => e.code === 'Space' && setHand(false);
    window.addEventListener('ab-zoom', onZoom);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('ab-zoom', onZoom);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  });

  /** Drag the page around with Space or the middle button, and let it coast a little on release. */
  const startPan = (e: React.PointerEvent) => {
    const st = stageRef.current;
    if (!st) return;
    e.preventDefault();
    e.stopPropagation();
    setPanning(true);
    let lx = e.clientX;
    let ly = e.clientY;
    let vx = 0;
    let vy = 0;
    const move = (ev: PointerEvent) => {
      vx = lx - ev.clientX;
      vy = ly - ev.clientY;
      st.scrollLeft += vx;
      st.scrollTop += vy;
      lx = ev.clientX;
      ly = ev.clientY;
    };
    const coast = () => {
      vx *= 0.92;
      vy *= 0.92;
      st.scrollLeft += vx;
      st.scrollTop += vy;
      if (Math.hypot(vx, vy) > 0.4) requestAnimationFrame(coast);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setPanning(false);
      requestAnimationFrame(coast);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const frame = () => frameRef.current as HTMLDivElement;
  const wrapperOf = (id: string | null) =>
    id ? frame().querySelector<HTMLElement>(`[data-node-id="${id}"]`) : null;

  // A new or newly selected block can be off screen (click to add, layers panel): bring it in view.
  useLayoutEffect(() => {
    const w = selected && frameRef.current?.querySelector(`[data-node-id="${selected}"]`);
    if (w) (w as HTMLElement).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected]);

  // Measure overlays after every render; setState bails out when nothing moved.
  // Renders are not the only thing that moves a block: a sibling that grows, text that loads or
  // a font that arrives shifts it without re-rendering Canvas, so measureRef is also run by the
  // observers below.
  const measureRef = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    measureRef.current = () => {
      const f = frameRef.current;
      if (!f) return;
      const measure = (id: string | null) => {
        const w = id ? f.querySelector(`[data-node-id="${id}"]`) : null;
        return w ? relRect(boxEl(w), f) : null;
      };
      const s = measure(selected);
      const h = hover && hover !== selected ? measure(hover) : null;
      const others = selection
        .filter((id) => id !== selected)
        .map(measure)
        .filter((r): r is Rect => !!r);
      setSelRect((prev) => (sameRect(prev, s) ? prev : s));
      setGroupRects((prev) => (sameRects(prev, others) ? prev : others));
      setHoverRect((prev) => (sameRect(prev, h) ? prev : h));
    };
    measureRef.current();
  });

  // Keep the overlays on their blocks while the page changes size underneath them.
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measureRef.current());
    };
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    const watchSizes = () => {
      if (!sizes) return;
      sizes.disconnect();
      sizes.observe(f);
      for (const w of f.querySelectorAll<HTMLElement>('[data-node-id]')) sizes.observe(boxEl(w));
    };
    const changes = new MutationObserver((records) => {
      // Overlay boxes are drawn from the measurement itself; ignoring them stops a feedback loop.
      if (records.some((r) => !(r.target as Element).closest?.('.ab-overlay'))) {
        watchSizes();
        schedule();
      }
    });
    watchSizes();
    changes.observe(f, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', schedule);
    document.fonts?.addEventListener('loadingdone', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      sizes?.disconnect();
      changes.disconnect();
      window.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, []);

  /** Where would something dropped at this client point land? */
  const computeDrop = (cx: number, cy: number, excludeId: string | null, size: Rect): Drop => {
    const f = frame();
    const fr = f.getBoundingClientRect();
    const hidden = excludeId ? wrapperOf(excludeId) : null;
    let container: HTMLElement | null = null;
    for (const el of document.elementsFromPoint(cx, cy)) {
      if (!f.contains(el)) continue;
      let w = (el as HTMLElement).closest<HTMLElement>('[data-node-id]');
      while (w) {
        if (w.dataset.container && !hidden?.contains(w)) {
          container = w;
          break;
        }
        w = w.parentElement?.closest<HTMLElement>('[data-node-id]') ?? null;
      }
      if (container) break;
    }
    const point = { x: (cx - fr.left) / Z, y: (cy - fr.top) / Z };

    if (container) {
      const cEl = boxEl(container);
      const kids = [...cEl.children].filter(
        (k): k is HTMLElement => k instanceof HTMLElement && !!k.dataset.nodeId && k !== hidden,
      );
      const rects = kids.map((k) => relRect(boxEl(k), f));
      const cs = getComputedStyle(cEl);
      const horizontal = cs.display === 'grid' || cs.flexDirection === 'row';
      const index = insertionIndex(rects, point, horizontal);
      const box = relRect(cEl, f);
      const ref = rects[index] ?? rects.at(-1);
      let line: Rect;
      if (!ref) line = { x: box.x + 6, y: box.y + 6, w: Math.max(box.w - 12, 8), h: 3 };
      else if (horizontal) {
        const x = rects[index] ? ref.x : ref.x + ref.w;
        line = { x: x - 1, y: ref.y, w: 3, h: ref.h };
      } else {
        const y = rects[index] ? ref.y : ref.y + ref.h;
        line = { x: ref.x, y: y - 1, w: ref.w, h: 3 };
      }
      return { parentId: container.dataset.nodeId ?? null, index, box, line, guides: [] };
    }

    // Free placement on the page, snapped to siblings and the 8px grid.
    const others = [...f.querySelectorAll<HTMLElement>(':scope > [data-node-id]')]
      .filter((w) => w !== hidden)
      .map((w) => relRect(boxEl(w), f));
    const snapped = snapRect(
      { ...size, x: point.x - size.w / 2, y: point.y - size.h / 2 },
      others,
      {
        w: f.clientWidth,
      },
    );
    return {
      parentId: null,
      index: Number.MAX_SAFE_INTEGER,
      pos: { x: snapped.x, y: snapped.y },
      guides: snapped.guides,
      box: { x: snapped.x, y: snapped.y, w: size.w, h: size.h },
    };
  };

  const onPaletteOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes(TYPE_MIME)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDrop(computeDrop(e.clientX, e.clientY, null, { x: 0, y: 0, w: 120, h: 40 }));
  };

  const onPaletteDrop = (e: React.DragEvent) => {
    const type = e.dataTransfer.getData(TYPE_MIME);
    if (!type) return;
    e.preventDefault();
    const d = computeDrop(e.clientX, e.clientY, null, { x: 0, y: 0, w: 120, h: 40 });
    setDrop(null);
    const id = useBuilder.getState().add(type, d.parentId, d.index, d.pos);
    if (!id || d.parentId !== null) return;
    // The ghost was a guess (120x40). Once the real block is drawn, centre it on the pointer.
    const at = {
      x: (e.clientX - frame().getBoundingClientRect().left) / Z,
      y: (e.clientY - frame().getBoundingClientRect().top) / Z,
    };
    requestAnimationFrame(() => {
      const w = wrapperOf(id);
      if (!w) return;
      const r = relRect(boxEl(w), frame());
      const snap = (n: number) => Math.max(0, Math.round(n / 8) * 8);
      useBuilder.getState().setPos(id, { x: snap(at.x - r.w / 2), y: snap(at.y - r.h / 2) });
    });
  };

  const idAt = (t: EventTarget | null) =>
    (t as HTMLElement | null)?.closest?.<HTMLElement>('[data-node-id]')?.dataset.nodeId ?? null;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const id = idAt(e.target);
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      if (id) useBuilder.getState().toggleSelect(id);
      return;
    }
    // Pressing a block that is already part of a group keeps the group, so the whole group can be dragged.
    select(id, true);
    if (!id) return;
    const loc = locate(useBuilder.getState().project.root, id);
    if (!loc || loc.node.locked) return;
    const w = wrapperOf(id);
    if (!w) return;
    const sel = useBuilder.getState().selection;
    const group = sel.length > 1 && sel.includes(id) ? sel : null;
    const origin = loc.node.pos;
    const rect = relRect(boxEl(w), frame());
    const startX = e.clientX;
    const startY = e.clientY;
    const grab = {
      x: (startX - frame().getBoundingClientRect().left) / Z - rect.x,
      y: (startY - frame().getBoundingClientRect().top) / Z - rect.y,
    };
    let active = false;
    let last: Drop | null = null;

    const move = (ev: PointerEvent) => {
      if (!active && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
      active = true;
      const f = frame().getBoundingClientRect();
      // Position the dragged rect by the grab offset so snapping works on its edges.
      const cx = (ev.clientX - f.left) / Z - grab.x + rect.w / 2;
      const cy = (ev.clientY - f.top) / Z - grab.y + rect.h / 2;
      const d = computeDrop(ev.clientX, ev.clientY, id, rect);
      if (d.parentId === null) {
        const others = [...frame().querySelectorAll<HTMLElement>(':scope > [data-node-id]')]
          .filter((el) => el !== w)
          .map((el) => relRect(boxEl(el), frame()));
        const s = snapRect(
          { x: cx - rect.w / 2, y: cy - rect.h / 2, w: rect.w, h: rect.h },
          others,
          { w: frame().clientWidth },
        );
        d.pos = { x: s.x, y: s.y };
        d.guides = s.guides;
        d.box = { x: s.x, y: s.y, w: rect.w, h: rect.h };
        const delta =
          origin && d.pos ? { x: d.pos.x - origin.x, y: d.pos.y - origin.y } : undefined;
        setDragging(group && delta ? { id, pos: d.pos, delta, ids: group } : { id, pos: d.pos });
      } else setDragging(null);
      last = d;
      setDrop(d);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setDrop(null);
      setDragging(null);
      if (active && last) {
        const st = useBuilder.getState();
        if (group && origin && last.parentId === null && last.pos) st.moveSelection(id, last.pos);
        else st.move(id, last.parentId, last.index, last.pos);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const width = DEVICES[device];

  return (
    <div className="ab-canvas-root">
      <div
        ref={stageRef}
        className={`ab-stage${hand ? ' is-hand' : ''}${panning ? ' is-panning' : ''}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the stage scrolls, so it must be keyboard reachable
        tabIndex={0}
        aria-label={t('Builder.Canvas.Area.Label')}
        role="group"
        onPointerDownCapture={(e) => (hand || e.button === 1) && startPan(e)}
        onPointerDown={(e) => !(e.target as HTMLElement).closest('.ab-frame-wrap') && select(null)}
      >
        <div
          className="ab-zoomwrap"
          style={{ width: width * zoom + 2 * PAD, height: frameH * zoom + 2 * PAD }}
        >
          <div
            className="ab-frame-wrap"
            style={{ width, left: PAD, top: PAD, transform: `scale(${zoom})` }}
            data-testid="frame-wrap"
          >
            {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: pointer-driven design surface, keyboard handled globally */}
            <div
              ref={frameRef}
              className="ap-page ab-frame"
              data-testid="canvas"
              data-theme={project.theme}
              data-skin={project.skin}
              style={{
                ...tokenVars(project.theme, project.skin),
                ...({ '--ab-z': zoom } as React.CSSProperties),
                width,
                minHeight: 640,
              }}
              onPointerDown={onPointerDown}
              onClick={(e) => e.preventDefault()}
              onLoadCapture={() => setTick((t) => t + 1)}
              onDragStart={(e) => e.preventDefault()}
              onPointerMove={(e) => !dragging && setHover(idAt(e.target))}
              onPointerLeave={() => setHover(null)}
              onContextMenu={(e) => {
                e.preventDefault();
                const id = idAt(e.target);
                select(id, true);
                onContextMenu(id, e.clientX, e.clientY);
              }}
              onDragOver={onPaletteOver}
              onDragLeave={(e) => e.currentTarget === e.target && setDrop(null)}
              onDrop={onPaletteDrop}
            >
              <style>{ELEMENT_CSS}</style>
              <DragCtx.Provider value={dragging}>
                {project.root.map((n) => (
                  <NodeView key={n.id} node={n} />
                ))}
              </DragCtx.Provider>
              {project.root.length === 0 && !drop && (
                <div className="ab-empty">{t('Builder.Canvas.Page.Empty')}</div>
              )}
              {selRect && selected && !multi && <SelectionBar id={selected} rect={selRect} />}
              {selRect && selected && !multi && <ResizeHandles id={selected} rect={selRect} />}
              <div className="ab-overlay" aria-hidden>
                {hoverRect && <Box r={hoverRect} cls="ab-hover" />}
                {selRect && <Box r={selRect} cls="ab-selected" />}
                {groupRects.map((r, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: the rects are positional and rebuilt on every measure
                  <Box key={i} r={r} cls="ab-selected" />
                ))}
                {drop?.box && <Box r={drop.box} cls={drop.parentId ? 'ab-dropbox' : 'ab-ghost'} />}
                {drop?.line && <Box r={drop.line} cls="ab-dropline" />}
                {drop?.guides.map((g) => (
                  <div
                    key={`${g.axis}${g.at}`}
                    className={`ab-guide ab-guide-${g.axis}`}
                    style={g.axis === 'x' ? { left: g.at } : { top: g.at }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ZoomBar
        onIn={() => glideTo(zoom * 1.25)}
        onOut={() => glideTo(zoom / 1.25)}
        onReset={() => glideTo(1)}
        onFit={fit}
      />
    </div>
  );
}

function Box({ r, cls }: { r: Rect; cls: string }) {
  return <div className={cls} style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />;
}

/** The name tag and quick actions that follow the selected block, like a design tool's selection chip. */
function SelectionBar({ id, rect }: { id: string; rect: Rect }) {
  const node = useBuilder((s) => locate(s.project.root, id)?.node);
  if (!node) return null;
  const st = useBuilder.getState();
  const name = node.name || getComponent(node.type)?.name || node.type;
  const act = (label: string, run: () => void, Icon: typeof Copy) => (
    <button type="button" aria-label={label} title={label} onClick={run}>
      <Icon size={13} aria-hidden />
    </button>
  );
  return (
    <div
      className="ab-selbar"
      role="toolbar"
      aria-label={`${name} actions`}
      style={{ left: rect.x, top: Math.max(rect.y - 30 / Z, 2 / Z), transform: `scale(${1 / Z})` }}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
    >
      <span className="ab-seltag">{name}</span>
      {act('Duplicate (Ctrl+D)', () => st.duplicate(id), Copy)}
      {act('Wrap in a stack (Ctrl+G)', () => st.wrapInStack(id), Group)}
      {act('Bring forward (])', () => st.shift(id, 1), ArrowUp)}
      {act('Send backward ([)', () => st.shift(id, -1), ArrowDown)}
      {act('Delete (Del)', () => st.remove(id), Trash2)}
    </div>
  );
}

const DIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;
type Dir = (typeof DIRS)[number];
const snap8 = (n: number) => Math.round(n / 8) * 8;

/** Eight grips on a free block. Shift keeps the shape on corners, Alt turns the 8px snap off. */
function ResizeHandles({ id, rect }: { id: string; rect: Rect }) {
  const node = useBuilder((s) => locate(s.project.root, id)?.node);
  if (!node?.pos || node.locked) return null;
  const begin = (dir: Dir) => (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const r0 = rect;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / Z;
      const dy = (ev.clientY - sy) / Z;
      let left = r0.x + (dir.includes('w') ? dx : 0);
      let top = r0.y + (dir.includes('n') ? dy : 0);
      let right = r0.x + r0.w + (dir.includes('e') ? dx : 0);
      let bottom = r0.y + r0.h + (dir.includes('s') ? dy : 0);
      if (!ev.altKey) {
        if (dir.includes('w')) left = snap8(left);
        if (dir.includes('e')) right = snap8(right);
        if (dir.includes('n')) top = snap8(top);
        if (dir.includes('s')) bottom = snap8(bottom);
      }
      let w = Math.max(16, right - left);
      let h = Math.max(16, bottom - top);
      if (ev.shiftKey && dir.length === 2) {
        h = (w * r0.h) / r0.w;
        if (dir.includes('n')) top = bottom - h;
      }
      if (dir.includes('w')) left = r0.x + r0.w - w;
      if (dir.includes('n')) top = r0.y + r0.h - h;
      w = Math.round(w);
      h = Math.round(h);
      useBuilder
        .getState()
        .setBox(
          id,
          { x: Math.max(0, Math.round(left)), y: Math.max(0, Math.round(top)) },
          { w, h },
        );
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div
      className="ab-handles"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      {DIRS.map((d) => (
        <span key={d} className="ab-handle" data-dir={d} onPointerDown={begin(d)} />
      ))}
    </div>
  );
}

function ZoomBar(props: {
  onIn: () => void;
  onOut: () => void;
  onReset: () => void;
  onFit: () => void;
}) {
  const zoom = useBuilder((s) => s.zoom);
  const t = useT();
  return (
    <div className="ab-zoombar" role="toolbar" aria-label={t('Builder.Zoom.Bar.Label')}>
      <button
        type="button"
        aria-label={t('Builder.Zoom.Out.Label')}
        title={t('Builder.Zoom.Out.Label')}
        onClick={props.onOut}
      >
        <Minus size={14} aria-hidden />
      </button>
      <button
        type="button"
        className="ab-zoomval"
        aria-label={`${t('Builder.Zoom.Reset.Label')}, ${Math.round(zoom * 100)}%`}
        title={t('Builder.Zoom.Reset.Label')}
        onClick={props.onReset}
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        type="button"
        aria-label={t('Builder.Zoom.In.Label')}
        title={t('Builder.Zoom.In.Label')}
        onClick={props.onIn}
      >
        <Plus size={14} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={t('Builder.Zoom.Fit.Label')}
        title={t('Builder.Zoom.Fit.Label')}
        onClick={props.onFit}
      >
        <Maximize2 size={14} aria-hidden />
      </button>
    </div>
  );
}

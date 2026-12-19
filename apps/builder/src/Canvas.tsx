/**
 * Canvas.tsx: the page being built, drawn live in the centre of the builder.
 *
 * Where it lives: apps/builder/src, the stage between the Palette (left) and the Layers and
 * Inspector (right). It is the place where a designer sees the page as it will export.
 * Problem: a drop must land exactly where the designer points, with guides to line things up.
 * What it does: renders the project tree through the same registry definitions that export uses,
 * so what you see is what you get. It accepts drops from Palette (TYPE_MIME) and moves of existing
 * nodes (NODE_MIME), draws snap guides from snap.ts while dragging, and offers the templates when
 * the page is empty. Zoom and panning live in useZoomPan.ts, the overlay pieces in CanvasParts.tsx.
 * Gotcha: NODE_MIME and TYPE_MIME are the drag payload keys shared with Palette and Layers, so
 * rename them in all three files at once. The frame is overflow:clip and never scrolls: overlays are
 * measured relative to it, so a scrolling frame would pull them off their blocks.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, ResizeHandles, SelectionBar, ZoomBar } from './CanvasParts';
import { useT } from './catalog';
import { EmptyStart } from './EmptyStart';
import { boxEl, relRect, topLevel } from './measure';
import { DEVICES, locate, type Pos } from './model';
import { DragCtx, type Dragging, PageRoot } from './NodeView';
import { type Guide, insertionIndex, type Rect, snapRect } from './snap';
import { useBuilder } from './store';
import { ELEMENT_CSS, skinAttrs } from './tokens';
import { useZoomPan } from './useZoomPan';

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

/** Room around the page, in screen pixels, so it can be panned well past its edges. */
const PAD = 160;

/** Two lists of rects are the same when every rect matches, so the overlays do not re-render needlessly. */
const sameRects = (a: Rect[], b: Rect[]) =>
  a.length === b.length && a.every((r, i) => sameRect(r, b[i] ?? null));

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h);

interface Props {
  onContextMenu: (id: string | null, x: number, y: number) => void;
}

export function Canvas({ onContextMenu }: Props) {
  const { project, device, selected, selection, select } = useBuilder();
  const t = useT();
  const { stageRef, frameRef, frameH, hand, panning, startPan, glideTo, fit, zoom } = useZoomPan();
  const [hover, setHover] = useState<string | null>(null);
  const [selRect, setSelRect] = useState<Rect | null>(null);
  /** Outlines of the selected blocks other than the primary one. */
  const [groupRects, setGroupRects] = useState<Rect[]>([]);
  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const [, setTick] = useState(0);
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const multi = selection.length > 1;
  const Z = zoom;
  const rel = (el: Element, f: Element) => relRect(el, f, useBuilder.getState().zoom);

  const frame = () => frameRef.current as HTMLDivElement;
  const wrapperOf = (id: string | null) =>
    id ? frame().querySelector<HTMLElement>(`[data-node-id="${id}"]`) : null;

  // A new or newly selected block can be off screen (click to add, layers panel): scroll the STAGE
  // just enough to bring it in view. scrollIntoView is avoided: it would scroll every ancestor.
  useLayoutEffect(() => {
    const st = stageRef.current;
    const w = selected && frameRef.current?.querySelector(`[data-node-id="${selected}"]`);
    if (!st || !w) return;
    const r = boxEl(w).getBoundingClientRect();
    const s = st.getBoundingClientRect();
    const away = (lo: number, hi: number, slo: number, shi: number) =>
      lo < slo ? lo - slo - 16 : hi > shi ? Math.min(hi - shi + 16, lo - slo - 16) : 0;
    st.scrollBy({
      left: away(r.left, r.right, s.left, s.right),
      top: away(r.top, r.bottom, s.top, s.bottom),
    });
  }, [selected, stageRef, frameRef]);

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
        return w ? rel(boxEl(w), f) : null;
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
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => measureRef.current());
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
      cancelAnimationFrame(raf);
      sizes?.disconnect();
      changes.disconnect();
      window.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', schedule);
    };
  }, [frameRef]);

  /** The top-level blocks other than `hidden`, as rects, for snapping. */
  const topRects = (hidden: HTMLElement | null) =>
    topLevel(frame())
      .filter((w) => w !== hidden)
      .map((w) => rel(boxEl(w), frame()));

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
      const rects = kids.map((k) => rel(boxEl(k), f));
      const cs = getComputedStyle(cEl);
      const horizontal = cs.display === 'grid' || cs.flexDirection === 'row';
      const index = insertionIndex(rects, point, horizontal);
      const box = rel(cEl, f);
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
    const snapped = snapRect(
      { ...size, x: point.x - size.w / 2, y: point.y - size.h / 2 },
      topRects(hidden),
      { w: f.clientWidth },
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
      const r = rel(boxEl(w), frame());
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
    const rect = rel(boxEl(w), frame());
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
        const s = snapRect(
          { x: cx - rect.w / 2, y: cy - rect.h / 2, w: rect.w, h: rect.h },
          topRects(w),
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
              className="ap-page ap-skin-scope ab-frame"
              data-testid="canvas"
              {...skinAttrs(project.theme, project.skin)}
              style={{
                ...({ '--ab-z': zoom } as React.CSSProperties),
                width,
                minHeight: 640,
              }}
              onPointerDown={onPointerDown}
              onClick={(e) => e.preventDefault()}
              onLoadCapture={() => setTick((n) => n + 1)}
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
                <PageRoot nodes={project.root} />
              </DragCtx.Provider>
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
      {project.root.length === 0 && !drop && <EmptyStart />}
      <ZoomBar
        onIn={() => glideTo(zoom * 1.25)}
        onOut={() => glideTo(zoom / 1.25)}
        onReset={() => glideTo(1)}
        onFit={fit}
      />
    </div>
  );
}

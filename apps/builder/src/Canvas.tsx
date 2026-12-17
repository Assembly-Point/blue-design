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

import { ArrowDown, ArrowUp, Copy, Group, Trash2 } from 'lucide-react';
import {
  Component,
  createContext,
  type ErrorInfo,
  type ReactNode,
  useContext,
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

const DragCtx = createContext<{ id: string; pos: Pos } | null>(null);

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
  const pos = drag?.id === node.id ? drag.pos : node.pos;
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
      style={pos ? { left: pos.x, top: pos.y } : { display: 'contents' }}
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
  return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height };
}

const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h);

interface Props {
  onContextMenu: (id: string | null, x: number, y: number) => void;
}

export function Canvas({ onContextMenu }: Props) {
  const { project, device, selected, select } = useBuilder();
  const t = useT();
  const frameRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [selRect, setSelRect] = useState<Rect | null>(null);
  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const [, setTick] = useState(0);
  const [dragging, setDragging] = useState<{ id: string; pos: Pos } | null>(null);

  const frame = () => frameRef.current as HTMLDivElement;
  const wrapperOf = (id: string | null) =>
    id ? frame().querySelector<HTMLElement>(`[data-node-id="${id}"]`) : null;

  // A new or newly selected block can be off screen (click to add, layers panel): bring it in view.
  useLayoutEffect(() => {
    const w = selected && frameRef.current?.querySelector(`[data-node-id="${selected}"]`);
    if (w) (w as HTMLElement).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected]);

  // Measure overlays after every render; setState bails out when nothing moved.
  useLayoutEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    const measure = (id: string | null) => {
      const w = id ? f.querySelector(`[data-node-id="${id}"]`) : null;
      return w ? relRect(boxEl(w), f) : null;
    };
    const s = measure(selected);
    const h = hover && hover !== selected ? measure(hover) : null;
    setSelRect((prev) => (sameRect(prev, s) ? prev : s));
    setHoverRect((prev) => (sameRect(prev, h) ? prev : h));
  });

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
    const point = { x: cx - fr.left, y: cy - fr.top };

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
      x: e.clientX - frame().getBoundingClientRect().left,
      y: e.clientY - frame().getBoundingClientRect().top,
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
    select(id);
    if (!id) return;
    const loc = locate(useBuilder.getState().project.root, id);
    if (!loc || loc.node.locked) return;
    const w = wrapperOf(id);
    if (!w) return;
    const rect = relRect(boxEl(w), frame());
    const startX = e.clientX;
    const startY = e.clientY;
    const grab = {
      x: startX - frame().getBoundingClientRect().left - rect.x,
      y: startY - frame().getBoundingClientRect().top - rect.y,
    };
    let active = false;
    let last: Drop | null = null;

    const move = (ev: PointerEvent) => {
      if (!active && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
      active = true;
      const f = frame().getBoundingClientRect();
      // Position the dragged rect by the grab offset so snapping works on its edges.
      const cx = ev.clientX - grab.x + rect.w / 2;
      const cy = ev.clientY - grab.y + rect.h / 2;
      const d = computeDrop(ev.clientX, ev.clientY, id, rect);
      if (d.parentId === null) {
        const others = [...frame().querySelectorAll<HTMLElement>(':scope > [data-node-id]')]
          .filter((el) => el !== w)
          .map((el) => relRect(boxEl(el), frame()));
        const s = snapRect(
          { x: cx - f.left - rect.w / 2, y: cy - f.top - rect.h / 2, w: rect.w, h: rect.h },
          others,
          { w: frame().clientWidth },
        );
        d.pos = { x: s.x, y: s.y };
        d.guides = s.guides;
        d.box = { x: s.x, y: s.y, w: rect.w, h: rect.h };
        setDragging({ id, pos: d.pos });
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
        st.move(id, last.parentId, last.index, last.pos);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const width = DEVICES[device];

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pointer click on the empty stage clears the selection
    <div
      className="ab-stage"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the stage scrolls on small screens, so it must be keyboard reachable
      tabIndex={0}
      aria-label={t('Builder.Canvas.Area.Label')}
      role="group"
      onPointerDown={(e) => e.target === e.currentTarget && select(null)}
    >
      <div className="ab-frame-wrap" style={{ width }} data-testid="frame-wrap">
        {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: pointer-driven design surface, keyboard handled globally */}
        <div
          ref={frameRef}
          className="ap-page ab-frame"
          data-testid="canvas"
          data-theme={project.theme}
          data-skin={project.skin}
          style={{ ...tokenVars(project.theme, project.skin), width, minHeight: 640 }}
          onPointerDown={onPointerDown}
          onClick={(e) => e.preventDefault()}
          onLoadCapture={() => setTick((t) => t + 1)}
          onDragStart={(e) => e.preventDefault()}
          onPointerMove={(e) => !dragging && setHover(idAt(e.target))}
          onPointerLeave={() => setHover(null)}
          onContextMenu={(e) => {
            e.preventDefault();
            const id = idAt(e.target);
            select(id);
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
          {selRect && selected && <SelectionBar id={selected} rect={selRect} />}
          <div className="ab-overlay" aria-hidden>
            {hoverRect && <Box r={hoverRect} cls="ab-hover" />}
            {selRect && <Box r={selRect} cls="ab-selected" />}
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
    // biome-ignore lint/a11y/useSemanticElements: a floating toolbar over the canvas, not a form group
    <div
      className="ab-selbar"
      role="toolbar"
      aria-label={`${name} actions`}
      style={{ left: rect.x, top: Math.max(rect.y - 30, 2) }}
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

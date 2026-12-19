/**
 * CanvasParts.tsx: the small pieces drawn over the canvas: selection box, name tag, resize grips, zoom bar.
 *
 * Where it lives: apps/builder/src, used only by Canvas.tsx.
 * Problem: Canvas.tsx held drawing and pointer logic together and grew past a readable size.
 * What it does: Box paints a rect from the overlay measurements; SelectionBar is the chip with quick
 * actions that follows the selected block; ResizeHandles are the eight grips of a free block (Shift
 * keeps the shape on corners, Alt turns the 8px snap off); ZoomBar holds the zoom buttons.
 * Gotcha: every rect here is in page pixels relative to the frame, so sizes that must stay constant on
 * screen (the chip, the grips) are divided by the zoom.
 */
import { ArrowDown, ArrowUp, Copy, Group, Maximize2, Minus, Plus, Trash2 } from 'lucide-react';
import { useT } from './catalog';
import { locate } from './model';
import { getComponent } from './registry';
import type { Rect } from './snap';
import { useBuilder } from './store';

export function Box({ r, cls }: { r: Rect; cls: string }) {
  return <div className={cls} style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />;
}

/** The name tag and quick actions that follow the selected block, like a design tool's selection chip. */
export function SelectionBar({ id, rect }: { id: string; rect: Rect }) {
  const node = useBuilder((s) => locate(s.project.root, id)?.node);
  const zoom = useBuilder((s) => s.zoom);
  const t = useT();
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
      aria-label={t('Builder.Canvas.Selection.Label', { name })}
      style={{
        left: rect.x,
        top: Math.max(rect.y - 30 / zoom, 2 / zoom),
        transform: `scale(${1 / zoom})`,
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
    >
      <span className="ab-seltag">{name}</span>
      {act(t('Builder.Menu.Duplicate.Action'), () => st.duplicate(id), Copy)}
      {act(t('Builder.Menu.WrapInStack.Action'), () => st.wrapInStack(id), Group)}
      {act(t('Builder.Menu.BringForward.Action'), () => st.shift(id, 1), ArrowUp)}
      {act(t('Builder.Menu.SendBackward.Action'), () => st.shift(id, -1), ArrowDown)}
      {act(t('Builder.Menu.Delete.Action'), () => st.remove(id), Trash2)}
    </div>
  );
}

const DIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;
type Dir = (typeof DIRS)[number];
const snap8 = (n: number) => Math.round(n / 8) * 8;

/** Eight grips on a free block. Shift keeps the shape on corners, Alt turns the 8px snap off. */
export function ResizeHandles({ id, rect }: { id: string; rect: Rect }) {
  const node = useBuilder((s) => locate(s.project.root, id)?.node);
  if (!node?.pos || node.locked) return null;
  const begin = (dir: Dir) => (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const r0 = rect;
    const z = useBuilder.getState().zoom;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / z;
      const dy = (ev.clientY - sy) / z;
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

export function ZoomBar(props: {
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

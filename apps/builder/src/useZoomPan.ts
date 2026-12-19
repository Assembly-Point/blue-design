/**
 * useZoomPan.ts: zoom, fit and panning of the canvas stage.
 *
 * Where it lives: apps/builder/src, used by Canvas.tsx, which hands the refs to the stage and frame.
 * Problem: the page is drawn scaled inside a scrolling stage. Zoom must keep the point under the
 * pointer still, a page wider than the stage must open fitted, and Space or the middle button must
 * pan, all without Canvas.tsx growing past a readable size.
 * What it does: owns the stage and frame refs, eased zoom (glideTo), fit to width, Ctrl or pinch wheel
 * zoom, the keyboard zoom events sent by App ('ab-zoom'), Space-to-pan, and the frame height the
 * scroll area needs. Zoom itself lives in the store (zoom, setZoom).
 * Gotcha: only the STAGE scrolls. The frame is overflow:clip; a scrolling frame would carry its
 * content away from the overlays, which are measured relative to it.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DEVICES } from './model';
import { useBuilder } from './store';

const curZoom = () => useBuilder.getState().zoom;

export function useZoomPan() {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ cx: number; cy: number; ux: number; uy: number } | null>(null);
  const glide = useRef(0);
  const autoFit = useRef(true);
  const [frameH, setFrameH] = useState(640);
  const [hand, setHand] = useState(false);
  const [panning, setPanning] = useState(false);
  const zoom = useBuilder((s) => s.zoom);
  const device = useBuilder((s) => s.device);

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
    anchor.current = { cx: x, cy: y, ux: (x - fr.left) / curZoom(), uy: (y - fr.top) / curZoom() };
    useBuilder.getState().setZoom(next);
  };
  /** Eases to a zoom level instead of jumping, so buttons and shortcuts feel fluid. */
  const glideTo = (target: number, cx?: number, cy?: number) => {
    cancelAnimationFrame(glide.current);
    const goal = Math.min(4, Math.max(0.1, target));
    const step = () => {
      const z = curZoom();
      const next = Math.abs(goal - z) < 0.004 ? goal : z + (goal - z) * 0.3;
      zoomTo(next, cx, cy);
      if (next !== goal) glide.current = requestAnimationFrame(step);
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
      zoomTo(curZoom() * Math.exp(-e.deltaY * k), e.clientX, e.clientY);
    };
    st.addEventListener('wheel', onWheel, { passive: false });
    return () => st.removeEventListener('wheel', onWheel);
  });

  // Keyboard zoom comes from App as an event; Space turns the pointer into a hand to drag the page around.
  useEffect(() => {
    const onZoom = (e: Event) => {
      const how = (e as CustomEvent<string>).detail;
      const z = curZoom();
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

  return { stageRef, frameRef, frameH, hand, panning, startPan, glideTo, fit, zoom };
}

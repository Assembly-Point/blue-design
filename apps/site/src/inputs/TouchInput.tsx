/**
 * TouchInput.tsx: the /demo/inputs/touch page, every finger on the screen and the two-finger gestures.
 *
 * Where it lives: apps/site/src/inputs. Pointer events with pointerType touch; the mouse is ignored
 * here so a click does not count as a finger.
 * What it does: draws a dot for each touch point, shows the count and the most points seen at once, and
 * for two fingers the pinch factor (distance now over distance at the start) and the turn in degrees.
 * Gotcha: touch-action is none on the area, which is what lets the page read the drag at all.
 */
import { type PointerEvent, useRef, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Readout, Stage } from './shared';

interface Point {
  x: number;
  y: number;
}

const angle = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export function TouchInput() {
  const t = useInputsT();
  const points = useRef(new Map<number, Point>());
  const start = useRef<{ dist: number; angle: number } | null>(null);
  const [shown, setShown] = useState<Point[]>([]);
  const [maxSeen, setMaxSeen] = useState(0);
  const [gesture, setGesture] = useState({ pinch: 1, turn: 0 });

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (e.type === 'pointerdown' || e.type === 'pointermove') points.current.set(e.pointerId, p);
    else points.current.delete(e.pointerId);

    const all = [...points.current.values()];
    setShown(all);
    setMaxSeen((m) => Math.max(m, all.length));

    if (all.length === 2) {
      const [a, b] = all as [Point, Point];
      if (!start.current) start.current = { dist: dist(a, b), angle: angle(a, b) };
      const s = start.current;
      setGesture({
        pinch: s.dist > 0 ? dist(a, b) / s.dist : 1,
        turn: angle(a, b) - s.angle,
      });
    } else if (all.length < 2) {
      start.current = null;
    }
  };

  return (
    <InputsPage title={t('Inputs.Touch.Title')} lead={t('Inputs.Touch.Lead')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label={t('Inputs.Touch.Points')} value={shown.length} />
        <Readout label={t('Inputs.Touch.Max')} value={maxSeen} />
        <Readout label={t('Inputs.Touch.Pinch')} value={`${gesture.pinch.toFixed(2)}×`} />
        <Readout label={t('Inputs.Touch.Rotation')} value={`${Math.round(gesture.turn)}°`} />
      </div>
      <Stage className="p-0">
        <div
          data-testid="touch-area"
          className="relative h-80 select-none overflow-hidden rounded-blue-design"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            if (e.pointerType !== 'touch') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            update(e);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch' && points.current.has(e.pointerId)) update(e);
          }}
          onPointerUp={(e) => {
            if (e.pointerType === 'touch') update(e);
          }}
          onPointerCancel={(e) => {
            if (e.pointerType === 'touch') update(e);
          }}
        >
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-mute">
            {t('Inputs.Touch.Area')}
          </span>
          {shown.map((p, i) => (
            <span
              // Index keys: the dots are a picture of the current points, not list items.
              // biome-ignore lint/suspicious/noArrayIndexKey: positions change every frame
              key={i}
              aria-hidden
              className="pointer-events-none absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-solid/40 ring-2 ring-accent-solid"
              style={{ left: p.x, top: p.y }}
            />
          ))}
        </div>
      </Stage>
      <p className="m-0 max-w-[48rem] text-sm text-mute">{t('Inputs.Touch.Hint')}</p>
    </InputsPage>
  );
}

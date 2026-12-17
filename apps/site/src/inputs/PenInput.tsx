/**
 * PenInput.tsx: the /demo/inputs/pen page, a drawing canvas that reads pressure, tilt and the eraser.
 *
 * Where it lives: apps/site/src/inputs. Pointer events; the canvas is drawn on the spot, not redrawn.
 * What it does: the line width follows the pressure (a mouse reports 0.5, so it draws a steady line),
 * and the readouts show pressure, tilt, the tip or eraser end, and the pointer type.
 * Gotcha: pressure and tilt are 0 and 90 degrees on devices that do not report them, so the numbers
 * are honest about the device rather than estimated.
 */
import { Button } from '@apds/ui';
import { Eraser } from 'lucide-react';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, Readout, Stage } from './shared';

interface Live {
  pressure: number;
  tilt: string;
  eraser: boolean;
  type: string;
}

const NONE: Live = { pressure: 0, tilt: '–', eraser: false, type: '' };

export function PenInput() {
  const t = useInputsT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const drawing = useRef(false);
  const [live, setLive] = useState<Live>(NONE);

  // Size the drawing buffer to the screen so lines stay sharp on high-density displays.
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      const img = c.width ? c.getContext('2d')?.getImageData(0, 0, c.width, c.height) : null;
      c.width = Math.round(r.width * ratio);
      c.height = Math.round(r.height * ratio);
      const ctx = c.getContext('2d');
      if (ctx && img) ctx.putImageData(img, 0, 0);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = e.currentTarget.width / r.width;
    return { x: (e.clientX - r.left) * ratio, y: (e.clientY - r.top) * ratio };
  };

  const describe = (e: PointerEvent<HTMLCanvasElement>): Live => ({
    pressure: e.pressure,
    tilt: e.pointerType === 'pen' ? `${Math.round(e.tiltX)}°, ${Math.round(e.tiltY)}°` : '–',
    eraser: (e.buttons & 32) === 32,
    type: e.pointerType,
  });

  const stroke = (e: PointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext('2d');
    const p = pos(e);
    if (!ctx || !last.current) return;
    const pressure = e.pressure > 0 ? e.pressure : 0.5;
    const eraser = (e.buttons & 32) === 32;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = (2 + pressure * 14) * (window.devicePixelRatio || 1);
    ctx.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color;
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
    last.current = p;
  };

  const clear = () => {
    const c = canvas.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  return (
    <InputsPage title={t('Inputs.Pen.Title')} lead={t('Inputs.Pen.Lead')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout label={t('Inputs.Pen.Pressure')} value={live.pressure.toFixed(2)} />
        <Readout label={t('Inputs.Pen.Tilt')} value={live.tilt} />
        <Readout
          label={t('Inputs.Pen.Tip')}
          value={live.eraser ? t('Inputs.Pen.Eraser') : t('Inputs.Pen.Tip')}
        />
        <Readout
          label={t('Inputs.Pointer.Type')}
          value={
            live.type
              ? t(`Inputs.Pointer.${live.type}` as 'Inputs.Pointer.mouse')
              : t('Inputs.Pointer.None')
          }
        />
      </div>
      <Stage className="p-0">
        <canvas
          ref={canvas}
          aria-label={t('Inputs.Pen.Area')}
          className="block h-80 w-full touch-none rounded-apds text-fg"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drawing.current = true;
            last.current = pos(e);
            setLive(describe(e));
          }}
          onPointerMove={(e) => {
            setLive(describe(e));
            if (drawing.current) stroke(e);
          }}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
          }}
          onPointerCancel={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
      </Stage>
      <div>
        <Button
          variant="secondary"
          icon={<Eraser className="size-4" aria-hidden />}
          onClick={clear}
        >
          {t('Inputs.Pen.Clear.Action')}
        </Button>
      </div>
    </InputsPage>
  );
}

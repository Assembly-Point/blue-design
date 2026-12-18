/**
 * MouseInput.tsx: the /demo/inputs/mouse page, pointer position, buttons and wheel in one area.
 *
 * Where it lives: apps/site/src/inputs. Pointer events cover mouse, pen and touch alike; the page shows
 * which kind is in use.
 * What it does: reports the position inside the area, the buttons held (left, right, middle), the
 * pointer type, and the wheel total. A trackpad sends many small wheel events, a mouse wheel few big ones.
 * Gotcha: the area sets touch-action to none, so a finger drags here instead of scrolling the page.
 */

import { Button } from '@blue-design/ui';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useInputsT } from './i18n';
import { InputsPage, POINTER_KEYS, Readout, Stage } from './shared';

interface Pos {
  x: number;
  y: number;
}

const BUTTONS: [number, string][] = [
  [1, 'Inputs.Mouse.Left'],
  [2, 'Inputs.Mouse.Right'],
  [4, 'Inputs.Mouse.Middle'],
];

export function MouseInput() {
  const t = useInputsT();
  const [pos, setPos] = useState<Pos | null>(null);
  const [buttons, setButtons] = useState(0);
  const [type, setType] = useState<string | null>(null);
  const [wheel, setWheel] = useState({ x: 0, y: 0 });

  const reset = () => setWheel({ x: 0, y: 0 });
  const pointerName = type && POINTER_KEYS[type] ? t(POINTER_KEYS[type]) : t('Inputs.Pointer.None');
  const held = BUTTONS.filter(([bit]) => buttons & bit).map(([, key]) =>
    t(key as 'Inputs.Mouse.Left'),
  );

  return (
    <InputsPage title={t('Inputs.Mouse.Title')} lead={t('Inputs.Mouse.Lead')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout
          label={t('Inputs.Mouse.Position')}
          value={pos ? `${Math.round(pos.x)}, ${Math.round(pos.y)}` : '–'}
        />
        <Readout
          label={t('Inputs.Mouse.Buttons')}
          value={held.length ? held.join(' + ') : t('Inputs.Pointer.None')}
        />
        <Readout label={t('Inputs.Pointer.Type')} value={pointerName} />
        <Readout
          label={t('Inputs.Mouse.Wheel')}
          value={`${Math.round(wheel.x)}, ${Math.round(wheel.y)}`}
        />
      </div>
      <Stage className="p-0">
        <div
          data-testid="pointer-area"
          className="relative flex h-72 cursor-crosshair select-none items-center justify-center overflow-hidden rounded-blue-design"
          style={{ touchAction: 'none' }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
            setType(e.pointerType);
            setButtons(e.buttons);
          }}
          onPointerDown={(e) => {
            setType(e.pointerType);
            setButtons(e.buttons);
          }}
          onPointerUp={(e) => setButtons(e.buttons)}
          onPointerLeave={() => {
            setPos(null);
            setButtons(0);
          }}
          onWheel={(e) => {
            // Normalise the unit: deltaMode 1 is lines, 2 is pages. A line is about 16 px.
            const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
            setWheel((w) => ({ x: w.x + e.deltaX * unit, y: w.y + e.deltaY * unit }));
          }}
        >
          <span className="pointer-events-none text-sm text-mute">{t('Inputs.Mouse.Area')}</span>
          {pos && (
            <span
              aria-hidden
              className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-solid"
              style={{ left: pos.x, top: pos.y }}
            />
          )}
        </div>
      </Stage>
      <div>
        <Button
          variant="secondary"
          icon={<RotateCcw className="size-4" aria-hidden />}
          onClick={reset}
        >
          {t('Inputs.Reset.Action')}
        </Button>
      </div>
    </InputsPage>
  );
}

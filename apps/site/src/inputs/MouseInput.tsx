/**
 * MouseInput.tsx: the /demo/inputs/mouse page, a drawing board that shows how a pointer path is processed.
 *
 * Where it lives: apps/site/src/inputs, with the drawing code in ./mouse.
 * What it does: press and drag to draw. Between the raw pointer points and the line there are three
 * steps you can tune and compare: smoothing (filters), interpolation (curves) and prediction (a tail
 * drawn ahead of the pointer). The readouts show the position, buttons, pointer type, wheel total,
 * speed, event rate and how far the line trails the pointer. Right-click opens the board menu.
 * Gotcha: the area sets touch-action to none, so a finger draws here instead of scrolling the page.
 * Settings are saved on this device; the strokes are not.
 */
import { FloatingMenu, Kbd, type MenuItem, useContextMenu } from '@blue-design/commands';
import { Button, SplitPane } from '@blue-design/ui';
import {
  Check,
  ClipboardCopy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Minus,
  Pencil,
  Plus,
  Redo2,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Trash2,
  Undo2,
  Wand2,
} from 'lucide-react';
import { type KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInputsT } from './i18n';
import { DrawCanvas, type DrawHandle, type DrawState, type LiveInfo } from './mouse/DrawCanvas';
import { useMouseT } from './mouse/i18n';
import { SettingsPanel } from './mouse/SettingsPanel';
import {
  type BrushSettings,
  clamp,
  DEFAULT_SETTINGS,
  loadSettings,
  normalizeSettings,
  PRESETS,
  RANGES,
  saveSettings,
} from './mouse/settings';
import { InputsPage, POINTER_KEYS, Readout, Stage } from './shared';

const BUTTONS: [number, string][] = [
  [1, 'Inputs.Mouse.Left'],
  [2, 'Inputs.Mouse.Right'],
  [4, 'Inputs.Mouse.Middle'],
];

const NO_LIVE: LiveInfo = {
  x: null,
  y: null,
  buttons: 0,
  type: null,
  drawing: false,
  speed: 0,
  rate: 0,
  lag: 0,
  rawCount: 0,
  sampleCount: 0,
};

const NO_STATE: DrawState = { canUndo: false, canRedo: false, strokes: 0 };

export function MouseInput() {
  const t = useInputsT();
  const m = useMouseT();
  const draw = useRef<DrawHandle>(null);
  const menu = useContextMenu();
  const [settings, setSettings] = useState<BrushSettings>(loadSettings);
  const [live, setLive] = useState<LiveInfo>(NO_LIVE);
  const [state, setState] = useState<DrawState>(NO_STATE);
  const [wheel, setWheel] = useState({ x: 0, y: 0 });

  useEffect(() => saveSettings(settings), [settings]);

  const patch = useCallback(
    (p: Partial<BrushSettings>) => setSettings((s) => normalizeSettings({ ...s, ...p })),
    [],
  );
  const preset = useCallback((id: keyof typeof PRESETS) => patch(PRESETS[id]), [patch]);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  const resize = useCallback(
    (by: number) =>
      patch({ size: clamp(Math.round(settings.size + by), RANGES.size[0], RANGES.size[1]) }),
    [settings.size, patch],
  );

  const save = useCallback(async () => {
    const blob = await draw.current?.toBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'drawing.png';
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const canCopy = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const copy = useCallback(async () => {
    const blob = await draw.current?.toBlob();
    if (blob && canCopy)
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  }, [canCopy]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && k === 'z') draw.current?.[e.shiftKey ? 'redo' : 'undo']();
    else if (mod && k === 'y') draw.current?.redo();
    else if (!mod && k === 'b') patch({ tool: 'pen' });
    else if (!mod && k === 'e') patch({ tool: 'eraser' });
    else if (!mod && k === '[') resize(-2);
    else if (!mod && k === ']') resize(2);
    else return;
    e.preventDefault();
  };

  const items = useMemo<MenuItem[]>(() => {
    const flag = (key: 'showRaw' | 'showControl' | 'showPrediction', label: string): MenuItem => ({
      id: key,
      label,
      icon: settings[key] ? Eye : EyeOff,
      run: () => patch({ [key]: !settings[key] }),
    });
    return [
      {
        id: 'undo',
        label: m('Mouse.Undo.Action'),
        icon: Undo2,
        shortcut: 'mod+z',
        disabled: !state.canUndo,
        run: () => draw.current?.undo(),
      },
      {
        id: 'redo',
        label: m('Mouse.Redo.Action'),
        icon: Redo2,
        shortcut: 'mod+shift+z',
        disabled: !state.canRedo,
        run: () => draw.current?.redo(),
      },
      {
        id: 'tool',
        label: m('Mouse.Tool.Label'),
        icon: Pencil,
        separatorBefore: true,
        children: [
          {
            id: 'pen',
            label: m('Mouse.Tool.Pen'),
            icon: settings.tool === 'pen' ? Check : Pencil,
            shortcut: 'b',
            run: () => patch({ tool: 'pen' }),
          },
          {
            id: 'eraser',
            label: m('Mouse.Tool.Eraser'),
            icon: settings.tool === 'eraser' ? Check : Eraser,
            shortcut: 'e',
            run: () => patch({ tool: 'eraser' }),
          },
        ],
      },
      {
        id: 'size',
        label: m('Mouse.Menu.Size'),
        icon: Ruler,
        children: [
          {
            id: 'bigger',
            label: m('Mouse.Size.Label'),
            icon: Plus,
            shortcut: ']',
            run: () => resize(2),
          },
          {
            id: 'smaller',
            label: m('Mouse.Size.Label'),
            icon: Minus,
            shortcut: '[',
            run: () => resize(-2),
          },
          ...[2, 4, 8, 16, 32].map((n) => ({
            id: `size-${n}`,
            label: `${n} px`, // i18n-ignore: unit
            icon: settings.size === n ? Check : Ruler,
            run: () => patch({ size: n }),
          })),
        ],
      },
      {
        id: 'preset',
        label: m('Mouse.Menu.Preset'),
        icon: Wand2,
        children: (['raw', 'smooth', 'ink'] as const).map((id) => ({
          id,
          label: m(`Mouse.Preset.${id === 'raw' ? 'Raw' : id === 'smooth' ? 'Smooth' : 'Ink'}`),
          icon: Wand2,
          run: () => preset(id),
        })),
      },
      {
        id: 'overlays',
        label: m('Mouse.Menu.Overlays'),
        icon: SlidersHorizontal,
        children: [
          flag('showRaw', m('Mouse.Overlay.Raw')),
          flag('showControl', m('Mouse.Overlay.Control')),
          flag('showPrediction', m('Mouse.Overlay.Prediction')),
        ],
      },
      {
        id: 'save',
        label: m('Mouse.Save.Action'),
        icon: Download,
        separatorBefore: true,
        disabled: !state.strokes,
        run: () => void save(),
      },
      {
        id: 'copy',
        label: m('Mouse.Copy.Action'),
        icon: ClipboardCopy,
        disabled: !state.strokes || !canCopy,
        run: () => void copy(),
      },
      {
        id: 'reset',
        label: m('Mouse.Reset.Action'),
        icon: RotateCcw,
        separatorBefore: true,
        run: reset,
      },
      {
        id: 'clear',
        label: m('Mouse.Clear.Action'),
        icon: Trash2,
        danger: true,
        disabled: !state.strokes,
        run: () => draw.current?.clear(),
      },
    ];
  }, [m, settings, state, patch, preset, reset, canCopy, save, copy, resize]);

  const pointerName =
    live.type && POINTER_KEYS[live.type]
      ? t(POINTER_KEYS[live.type] as never)
      : t('Inputs.Pointer.None');
  const held = BUTTONS.filter(([bit]) => live.buttons & bit).map(([, key]) =>
    t(key as 'Inputs.Mouse.Left'),
  );
  const num = (v: number) => Math.round(v).toLocaleString();

  const board = (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={settings.tool === 'pen' ? 'primary' : 'secondary'}
          aria-pressed={settings.tool === 'pen'}
          icon={<Pencil className="size-4" aria-hidden />}
          onClick={() => patch({ tool: 'pen' })}
        >
          {m('Mouse.Tool.Pen')}
        </Button>
        <Button
          variant={settings.tool === 'eraser' ? 'primary' : 'secondary'}
          aria-pressed={settings.tool === 'eraser'}
          icon={<Eraser className="size-4" aria-hidden />}
          onClick={() => patch({ tool: 'eraser' })}
        >
          {m('Mouse.Tool.Eraser')}
        </Button>
        <Button
          variant="ghost"
          icon={<Undo2 className="size-4" aria-hidden />}
          aria-label={m('Mouse.Undo.Action')}
          disabled={!state.canUndo}
          onClick={() => draw.current?.undo()}
        />
        <Button
          variant="ghost"
          icon={<Redo2 className="size-4" aria-hidden />}
          aria-label={m('Mouse.Redo.Action')}
          disabled={!state.canRedo}
          onClick={() => draw.current?.redo()}
        />
        <Button
          variant="ghost"
          icon={<Download className="size-4" aria-hidden />}
          aria-label={m('Mouse.Save.Action')}
          disabled={!state.strokes}
          onClick={() => void save()}
        />
        <Button
          variant="ghost"
          icon={<Trash2 className="size-4" aria-hidden />}
          aria-label={m('Mouse.Clear.Action')}
          disabled={!state.strokes}
          onClick={() => draw.current?.clear()}
        />
      </div>
      <Stage className="p-0">
        {/* The wrapper takes the keys, the wheel and the right-click; the canvas inside takes the pointer. */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: keys and wheel bubble up from the focusable canvas inside */}
        <div
          role="presentation"
          onKeyDown={onKeyDown}
          onWheel={(e) => {
            // Normalise the unit: deltaMode 1 is lines, 2 is pages. A line is about 16 px.
            const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
            setWheel((w) => ({ x: w.x + e.deltaX * unit, y: w.y + e.deltaY * unit }));
          }}
          {...menu.props}
        >
          <DrawCanvas
            ref={draw}
            settings={settings}
            label={m('Mouse.Area.Label')}
            onLive={setLive}
            onState={setState}
          />
        </div>
      </Stage>
      <div className="text-xs text-mute">
        <Kbd combo="mod+z" /> <Kbd combo="b" /> <Kbd combo="e" /> <Kbd combo="[" />{' '}
        <Kbd combo="]" />
      </div>
    </div>
  );

  return (
    <InputsPage wide title={t('Inputs.Mouse.Title')} lead={t('Inputs.Mouse.Lead')}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Readout
          label={t('Inputs.Mouse.Position')}
          value={live.x === null || live.y === null ? '–' : `${num(live.x)}, ${num(live.y)}`}
        />
        <Readout
          label={t('Inputs.Mouse.Buttons')}
          value={held.length ? held.join(' + ') : t('Inputs.Pointer.None')}
        />
        <Readout label={t('Inputs.Pointer.Type')} value={pointerName} />
        <Readout label={t('Inputs.Mouse.Wheel')} value={`${num(wheel.x)}, ${num(wheel.y)}`} />
        <Readout label={m('Mouse.Speed')} value={`${num(live.speed)} px/s`} />
        <Readout label={m('Mouse.Rate')} value={num(live.rate)} />
        <Readout label={m('Mouse.Lag')} value={`${live.lag.toFixed(1)} px`} />
        <Readout
          label={m('Mouse.Points')}
          value={`${num(live.rawCount)} / ${num(live.sampleCount)}`}
        />
      </div>
      <SplitPane
        id="inputs-mouse"
        defaultSize={66}
        min={40}
        max={85}
        start={board}
        end={
          <SettingsPanel settings={settings} onChange={patch} onPreset={preset} onReset={reset} />
        }
      />
      <FloatingMenu
        items={items}
        open={menu.open}
        x={menu.x}
        y={menu.y}
        onClose={menu.close}
        opener={menu.opener}
        title={m('Mouse.Area.Label')}
      />
      <div>
        <Button
          variant="secondary"
          icon={<RotateCcw className="size-4" aria-hidden />}
          onClick={() => setWheel({ x: 0, y: 0 })}
        >
          {t('Inputs.Reset.Action')}
        </Button>
      </div>
    </InputsPage>
  );
}

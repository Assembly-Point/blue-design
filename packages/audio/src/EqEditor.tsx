/**
 * EqEditor.tsx: a parametric equaliser you draw on, with the live sound behind the curve
 * Five bands sit on a frequency (log) by gain graph. Drag a dot sideways to change its frequency and up or down for its gain.
 * Scroll over a dot, or use the Q box, to widen or narrow the band; double-click a dot to flatten it; arrow keys nudge the selected dot.
 * The filled curve is the real response of the filters, drawn by eqmath.ts, and the faint shape behind it is the live main-output spectrum.
 * The same editor is used for the master EQ and for the EQ on each effect send, so the two always feel the same.
 */

import { cn } from '@blue-design/ui';
import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type Lang, t } from './catalog';
import type { AudioEngine } from './engine';
import { bandType, eqResponseDb, freqToPos, posToFreq } from './eqmath';
import {
  applyPreset,
  clamp,
  EQ_FREQ_MAX,
  EQ_FREQ_MIN,
  EQ_PRESETS,
  EQ_Q_MAX,
  EQ_Q_MIN,
  EQ_RANGE,
  type EqBand,
} from './settings';

const POINTS = 160;
const GRID_F = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
const fmtF = (f: number) =>
  f >= 1000 ? `${+(f / 1000).toFixed(f >= 10000 ? 0 : 1)}k` : `${Math.round(f)}`;

export function EqEditor({
  bands,
  onChange,
  engine,
  lang,
  height = 220,
  idPrefix,
}: {
  bands: EqBand[];
  onChange: (bands: EqBand[]) => void;
  /** Gives the live spectrum behind the curve. Leave out for a plain editor. */
  engine?: AudioEngine;
  lang: Lang;
  height?: number;
  idPrefix: string;
}) {
  const H = height;
  const [W, setW] = useState(600);
  const svg = useRef<SVGSVGElement>(null);
  const spec = useRef<SVGPathElement>(null);
  const [sel, setSel] = useState(2);
  const drag = useRef<number | null>(null);
  // Draw in real pixels so dots stay round and text stays crisp at any width.
  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setW(Math.max(240, Math.round(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const x = (f: number) => freqToPos(f) * W;
  const y = (g: number) => H / 2 - (g / EQ_RANGE) * (H / 2 - 10);

  const curve = (() => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= POINTS; i++) {
      const f = posToFreq(i / POINTS);
      pts.push([
        (i / POINTS) * W,
        y(clamp(eqResponseDb(bands, f), -EQ_RANGE * 1.5, EQ_RANGE * 1.5)),
      ]);
    }
    const line = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
    return { line, fill: `${line}L${W} ${H / 2}L0 ${H / 2}Z` };
  })();

  // Live spectrum behind the curve.
  useEffect(() => {
    if (!engine) return;
    let raf = 0;
    const data = new Float32Array(engine.frequencyBins);
    const loop = () => {
      const rate = engine.frequencyData(data);
      if (spec.current) {
        if (!rate) spec.current.setAttribute('d', '');
        else {
          let d = `M0 ${H}`;
          for (let i = 0; i <= POINTS; i++) {
            const f = posToFreq(i / POINTS);
            const bin = Math.min(data.length - 1, Math.round((f / (rate / 2)) * data.length));
            const db = Math.max(-100, data[bin] as number);
            const h = ((db + 100) / 80) * (H * 0.9);
            d += `L${((i / POINTS) * W).toFixed(1)} ${(H - Math.max(0, h)).toFixed(1)}`;
          }
          spec.current.setAttribute('d', `${d}L${W} ${H}Z`);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, H, W]);

  const set = (i: number, patch: Partial<EqBand>) =>
    onChange(bands.map((b, k) => (k === i ? { ...b, ...patch } : b)));

  const move = (e: React.PointerEvent) => {
    const i = drag.current;
    const el = svg.current;
    if (i === null || !el) return;
    const r = el.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width, 0, 1);
    const py = clamp((e.clientY - r.top) / r.height, 0, 1);
    const g = ((H / 2 - py * H) / (H / 2 - 10)) * EQ_RANGE;
    set(i, {
      f: Math.round(clamp(posToFreq(px), EQ_FREQ_MIN, EQ_FREQ_MAX)),
      g: Math.round(clamp(g, -EQ_RANGE, EQ_RANGE) * 2) / 2,
    });
  };

  const key = (e: React.KeyboardEvent, i: number) => {
    const b = bands[i] as EqBand;
    const step = e.shiftKey ? 3 : 0.5;
    if (e.key === 'ArrowUp') set(i, { g: clamp(b.g + step, -EQ_RANGE, EQ_RANGE) });
    else if (e.key === 'ArrowDown') set(i, { g: clamp(b.g - step, -EQ_RANGE, EQ_RANGE) });
    else if (e.key === 'ArrowLeft')
      set(i, { f: clamp(b.f / 2 ** (step / 6), EQ_FREQ_MIN, EQ_FREQ_MAX) });
    else if (e.key === 'ArrowRight')
      set(i, { f: clamp(b.f * 2 ** (step / 6), EQ_FREQ_MIN, EQ_FREQ_MAX) });
    else return;
    e.preventDefault();
  };

  const b = bands[sel] as EqBand;
  const num =
    'w-16 rounded-blue-design-sm border border-line bg-bg px-1.5 py-0.5 text-xs tabular-nums';

  return (
    <div className="flex flex-col gap-2">
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        style={{ height: H }}
        className="block w-full touch-none select-none rounded-blue-design-sm border border-line bg-bg"
        aria-label={t('Audio.Mixer.Eq.Title', lang)}
        onPointerMove={move}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
      >
        {GRID_F.map((f) => (
          <g key={f} className="text-mute">
            <line x1={x(f)} x2={x(f)} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.15} />
            <text x={x(f) + 3} y={H - 4} fontSize={10} fill="currentColor" opacity={0.7}>
              {fmtF(f)}
            </text>
          </g>
        ))}
        {[-EQ_RANGE / 2, 0, EQ_RANGE / 2].map((g) => (
          <g key={g} className="text-mute">
            <line
              x1={0}
              x2={W}
              y1={y(g)}
              y2={y(g)}
              stroke="currentColor"
              strokeOpacity={g === 0 ? 0.4 : 0.15}
            />
            <text x={4} y={y(g) - 3} fontSize={10} fill="currentColor" opacity={0.7}>
              {g > 0 ? '+' : ''}
              {g}
            </text>
          </g>
        ))}
        {engine && <path ref={spec} className="fill-fg/10" d="" />}
        <path d={curve.fill} className="fill-acc/20" />
        <path d={curve.line} className="fill-none stroke-acc" strokeWidth={2.5} />
        {bands.map((band, i) => (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: bands are a fixed list
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={`${t('Audio.Mixer.Band.Label', lang)} ${i + 1}`}
            aria-valuemin={-EQ_RANGE}
            aria-valuemax={EQ_RANGE}
            aria-valuenow={band.g}
            aria-valuetext={`${fmtF(band.f)} Hz, ${band.g} dB`}
            className="cursor-grab outline-none"
            onFocus={() => setSel(i)}
            onKeyDown={(e) => key(e, i)}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture?.(e.pointerId);
              drag.current = i;
              setSel(i);
            }}
            onDoubleClick={() => set(i, { g: 0 })}
            onWheel={(e) =>
              set(i, { q: clamp(band.q * (e.deltaY < 0 ? 1.12 : 1 / 1.12), EQ_Q_MIN, EQ_Q_MAX) })
            }
          >
            <circle cx={x(band.f)} cy={y(band.g)} r={16} fill="transparent" />
            <circle
              cx={x(band.f)}
              cy={y(band.g)}
              r={sel === i ? 8 : 6}
              className={cn(sel === i ? 'fill-acc' : 'fill-bg', 'stroke-acc')}
              strokeWidth={2.5}
            />
            <text
              x={x(band.f)}
              y={y(band.g) - 13}
              fontSize={10}
              textAnchor="middle"
              className="fill-fg"
              opacity={sel === i ? 1 : 0}
            >
              {fmtF(band.f)} · {band.g > 0 ? '+' : ''}
              {band.g}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
        <span className="text-mute">
          {t('Audio.Mixer.Band.Label', lang)} {sel + 1} · {bandType(sel)}
        </span>
        <label className="flex items-center gap-1">
          {t('Audio.Mixer.Freq.Label', lang)}
          <input
            id={`${idPrefix}-f`}
            type="number"
            className={num}
            min={EQ_FREQ_MIN}
            max={EQ_FREQ_MAX}
            value={Math.round(b.f)}
            onChange={(e) =>
              set(sel, { f: clamp(Number(e.target.value) || b.f, EQ_FREQ_MIN, EQ_FREQ_MAX) })
            }
          />
        </label>
        <label className="flex items-center gap-1">
          {t('Audio.Mixer.Gain.Label', lang)}
          <input
            id={`${idPrefix}-g`}
            type="number"
            className={num}
            step={0.5}
            min={-EQ_RANGE}
            max={EQ_RANGE}
            value={b.g}
            onChange={(e) =>
              set(sel, { g: clamp(Number(e.target.value) || 0, -EQ_RANGE, EQ_RANGE) })
            }
          />
        </label>
        <label className="flex items-center gap-1">
          {t('Audio.Mixer.Quality.Label', lang)}
          <input
            id={`${idPrefix}-q`}
            type="number"
            className={num}
            step={0.1}
            min={EQ_Q_MIN}
            max={EQ_Q_MAX}
            value={+b.q.toFixed(2)}
            onChange={(e) =>
              set(sel, { q: clamp(Number(e.target.value) || b.q, EQ_Q_MIN, EQ_Q_MAX) })
            }
          />
        </label>
        <span className="ml-auto flex flex-wrap gap-1">
          {Object.entries(EQ_PRESETS).map(([name, gains]) => (
            <button
              key={name}
              type="button"
              onClick={() => onChange(applyPreset(bands, gains))}
              className="cursor-pointer rounded-blue-design-sm border border-line bg-bg px-2 py-0.5 text-xs hover:border-acc hover:text-acc active:bg-acc/10"
            >
              <SlidersHorizontal size={12} aria-hidden />
              {name}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}

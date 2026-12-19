/**
 * PriorityTriangle.tsx: one SVG triangle with three draggable corners for impact, urgency and ease.
 *
 * Context: ported from Blue List's TriageAxes (components/dashboard/triage-axes.js). Used in a task's edit popup.
 * What it shows: each corner sits on its axis between the centre (zero) and the tip (full); the filled shape
 * grows with the values. Under it, a live line names the level the three values give (priority-model.ts).
 * How you use it: drag a corner or click along its axis; or focus a corner and press the arrow keys
 * (right or up adds one step, left or down removes one, Home and End jump to the ends).
 * Gotcha: a zero still keeps its corner a little off the centre (FLOOR), or it could not be grabbed again.
 */
import { useLocale } from '@blue-design/i18n/core';
import { type KeyboardEvent, type PointerEvent, useRef } from 'react';
import { usePlannerT } from './planner-messages';
import {
  axisText,
  levelOf,
  PRIORITY_AXES,
  type PriorityInputs,
  priorityScore,
} from './priority-model';

const W = 290;
const H = 196;
const CX = 145;
const CY = 116;
const R = 76;
const FLOOR = 0.1;
const ANGLES = [-90, 30, 150].map((d) => (d * Math.PI) / 180);

const frac = (v: number, steps: number): number => FLOOR + (1 - FLOOR) * (v / steps);
const at = (i: number, f: number): [number, number] => [
  CX + Math.cos(ANGLES[i] as number) * R * f,
  CY + Math.sin(ANGLES[i] as number) * R * f,
];

const TONE_VAR = {
  mute: 'var(--ap-text-muted)',
  ok: 'var(--ap-ok)',
  info: 'var(--ap-info)',
  warn: 'var(--ap-warn)',
  bad: 'var(--ap-danger)',
} as const;

export interface PriorityTriangleProps {
  value: PriorityInputs;
  onChange: (next: PriorityInputs) => void;
  className?: string;
}

export function PriorityTriangle({ value, onChange, className }: PriorityTriangleProps) {
  const t = usePlannerT();
  const { locale } = useLocale();
  const lang = locale === 'en' ? 'en' : 'fr';
  const svg = useRef<SVGSVGElement>(null);
  const active = useRef<number | null>(null);

  const score = priorityScore(value);
  const level = levelOf(score);

  const set = (i: number, v: number) => {
    const axis = PRIORITY_AXES[i];
    if (!axis) return;
    const next = Math.min(axis.steps, Math.max(0, Math.round(v)));
    if (next !== value[axis.key]) onChange({ ...value, [axis.key]: next });
  };

  // The pointer's place along axis i, as a whole step.
  const valueAt = (i: number, e: PointerEvent<Element>): number | null => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    const axis = PRIORITY_AXES[i];
    if (!el || !m || !axis) return null;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(m.inverse());
    const a = ANGLES[i] as number;
    const along = ((p.x - CX) * Math.cos(a) + (p.y - CY) * Math.sin(a)) / R;
    const f = Math.min(1, Math.max(0, (along - FLOOR) / (1 - FLOOR)));
    return Math.round(f * axis.steps);
  };

  const down = (i: number) => (e: PointerEvent<SVGElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    active.current = i;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const v = valueAt(i, e);
    if (v !== null) set(i, v);
  };
  const move = (e: PointerEvent<SVGElement>) => {
    const i = active.current;
    if (i === null) return;
    const v = valueAt(i, e);
    if (v !== null) set(i, v);
  };
  const up = () => {
    active.current = null;
  };

  const key = (i: number) => (e: KeyboardEvent<SVGElement>) => {
    const axis = PRIORITY_AXES[i];
    if (!axis) return;
    const cur = value[axis.key];
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -1
          : 0;
    if (d) set(i, cur + d);
    else if (e.key === 'Home') set(i, 0);
    else if (e.key === 'End') set(i, axis.steps);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const shape = PRIORITY_AXES.map((a, i) => at(i, frac(value[a.key], a.steps)).join(',')).join(' ');
  const grid = (g: number) => PRIORITY_AXES.map((_, i) => at(i, g).join(',')).join(' ');

  return (
    <div className={className}>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label={t('Planner.Triangle.Label')}
        className="mx-auto block h-auto w-full max-w-80"
      >
        {[0.5, 1].map((g) => (
          <polygon key={g} points={grid(g)} fill="none" stroke="var(--ap-border)" strokeWidth={1} />
        ))}
        <polygon
          points={shape}
          fill="color-mix(in srgb, var(--ap-accent) 22%, transparent)"
          stroke="var(--ap-accent)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {PRIORITY_AXES.map((a, i) => {
          const tip = at(i, 1);
          const p = at(i, frac(value[a.key], a.steps));
          const text = axisText(a, value[a.key], lang);
          return (
            <g key={a.key}>
              <line
                x1={CX}
                y1={CY}
                x2={tip[0]}
                y2={tip[1]}
                stroke="var(--ap-border)"
                strokeWidth={1}
              />
              <line
                x1={CX}
                y1={CY}
                x2={tip[0]}
                y2={tip[1]}
                stroke="transparent"
                strokeWidth={22}
                style={{ cursor: 'pointer', touchAction: 'none' }}
                onPointerDown={down(i)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
              />
              <text
                x={tip[0]}
                y={i === 0 ? 14 : tip[1] + 22}
                textAnchor="middle"
                fontSize={11.5}
                fill="var(--ap-text-muted)"
              >
                {a.label[lang]}
                <tspan fill="var(--ap-text)" fontWeight={600} dx={4}>
                  {text}
                </tspan>
              </text>
              {/* The corner is the slider: biome sees an SVG circle, the role makes it one for assistive tech. */}
              <circle
                cx={p[0]}
                cy={p[1]}
                r={9}
                role="slider"
                tabIndex={0}
                aria-label={a.label[lang]}
                aria-valuemin={0}
                aria-valuemax={a.steps}
                aria-valuenow={value[a.key]}
                aria-valuetext={text}
                fill="var(--ap-surface)"
                stroke="var(--ap-accent)"
                strokeWidth={2.5}
                className="cursor-grab outline-none focus-visible:stroke-[var(--ap-focus)] [&:focus-visible]:stroke-[4]"
                style={{ touchAction: 'none' }}
                onPointerDown={down(i)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                onKeyDown={key(i)}
              />
            </g>
          );
        })}
      </svg>
      <p
        role="status"
        aria-live="polite"
        className="m-0 mt-1 text-center font-medium text-sm"
        style={{ color: TONE_VAR[level.tone] }}
      >
        {t('Planner.Triangle.Result', {
          level: level.label[lang],
          score: score.toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
            minimumFractionDigits: 1,
          }),
        })}
      </p>
    </div>
  );
}

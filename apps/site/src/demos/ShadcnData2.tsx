import { Heatmap, XYChart } from '@apds/charts';
import { useState } from 'react';
import { Pair } from './Pair';

const NAME = 'shadcn/ui';
const THEME = 'sh';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Deterministic sample grid: busy office hours on weekdays. */
const grid: number[][] = DAYS.map((_, d) =>
  Array.from({ length: 24 }, (_, h) => {
    const work = d < 5 && h >= 8 && h <= 18 ? 1 : 0.15;
    return Math.round((((d * 7 + h * 13) % 17) + 3) * work + (h === 12 ? 8 * work : 0));
  }),
);
const peak = Math.max(...grid.flat());

function ShHeat() {
  const [hover, setHover] = useState('Hover a cell');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">Activity by day and hour</p>
      <p className="sh-mute m-0 mb-2 text-xs">{hover}</p>
      <div
        role="img"
        aria-label="Activity by day and hour"
        className="grid gap-px"
        style={{ gridTemplateColumns: 'repeat(24, 1fr)' }}
      >
        {grid.flatMap((row, d) =>
          row.map((v, h) => (
            // biome-ignore lint/a11y/noStaticElementInteractions: pointer-only extra
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed grid
              key={`${d}-${h}`}
              onMouseEnter={() =>
                setHover(`${DAYS[d]} ${String(h).padStart(2, '0')}:00, ${v} events`)
              }
              className="aspect-square rounded-[2px]"
              style={{ background: '#2563eb', opacity: 0.08 + 0.92 * (v / peak) }}
            />
          )),
        )}
      </div>
    </div>
  );
}

const xs = Array.from({ length: 12 }, (_, i) => i);
const web = [120, 135, 128, 150, 162, 158, 175, 190, 184, 205, 220, 232];
const app = [80, 84, 92, 88, 101, 110, 106, 118, 125, 122, 134, 140];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function ShLine() {
  const [i, setI] = useState<number | null>(null);
  const w = 320;
  const h = 140;
  const px = (k: number) => 8 + (k / 11) * (w - 16);
  const py = (v: number) => h - ((v - 60) / 190) * h;
  const path = (vs: number[]) =>
    vs.map((v, k) => `${k ? 'L' : 'M'}${px(k).toFixed(1)},${py(v).toFixed(1)}`).join('');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">Visits per month</p>
      <p className="sh-mute m-0 mb-2 text-xs">
        {i === null ? 'Hover the chart' : `${MONTHS[i]}: Web ${web[i]}, App ${app[i]}`}
      </p>
      <svg
        viewBox={`0 0 ${w} ${h + 18}`}
        role="img"
        aria-label="Visits per month, Web and App lines"
        className="w-full"
      >
        {[0, 1, 2, 3].map((g) => (
          <line
            key={g}
            x1={0}
            x2={w}
            y1={(g / 3) * h}
            y2={(g / 3) * h}
            stroke="currentColor"
            opacity={0.12}
          />
        ))}
        <path d={path(web)} fill="none" stroke="#2563eb" strokeWidth={2} />
        <path d={path(app)} fill="none" stroke="#60a5fa" strokeWidth={2} />
        {i !== null && <circle cx={px(i)} cy={py(web[i] ?? 0)} r={4} fill="#2563eb" />}
        {xs.map((k) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: pointer-only extra
          <rect
            key={k}
            x={px(k) - (w - 16) / 22}
            y={0}
            width={(w - 16) / 11}
            height={h}
            fill="transparent"
            onMouseEnter={() => setI(k)}
            onMouseLeave={() => setI(null)}
          />
        ))}
        {[0, 3, 6, 9, 11].map((k) => (
          <text key={k} className="sh-d-axis" x={px(k)} y={h + 14} textAnchor="middle">
            {MONTHS[k]}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function ShadcnData2() {
  return (
    <>
      <Pair
        title="Heatmap"
        name={NAME}
        themeClass={THEME}
        apds={<Heatmap title="Activity by day and hour" grid={grid} unit=" events" />}
        other={<ShHeat />}
      />
      <Pair
        title="Line chart"
        name={NAME}
        themeClass={THEME}
        apds={
          <XYChart
            kind="line"
            data={{
              title: 'Visits per month',
              xs,
              xLabel: (x) => MONTHS[Math.round(x)] ?? '',
              series: [
                { id: 'web', name: 'Web', values: web },
                { id: 'app', name: 'App', values: app },
              ],
            }}
          />
        }
        other={<ShLine />}
      />
    </>
  );
}

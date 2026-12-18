import { Heatmap, XYChart } from '@blue-design/charts';
import { useState } from 'react';
import { type ComparisonKey, useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';

const NAME = 'shadcn/ui';
const THEME = 'sh';
const DAYS: ComparisonKey[] = [
  'Site.Comparisons.Demo.Day.Mon.Label',
  'Site.Comparisons.Demo.Day.Tue.Label',
  'Site.Comparisons.Demo.Day.Wed.Label',
  'Site.Comparisons.Demo.Day.Thu.Label',
  'Site.Comparisons.Demo.Day.Fri.Label',
  'Site.Comparisons.Demo.Day.Sat.Label',
  'Site.Comparisons.Demo.Day.Sun.Label',
];

/** Deterministic sample grid: busy office hours on weekdays. */
const grid: number[][] = DAYS.map((_, d) =>
  Array.from({ length: 24 }, (_, h) => {
    const work = d < 5 && h >= 8 && h <= 18 ? 1 : 0.15;
    return Math.round((((d * 7 + h * 13) % 17) + 3) * work + (h === 12 ? 8 * work : 0));
  }),
);
const peak = Math.max(...grid.flat());

function ShHeat() {
  const t = useComparisonT();
  const [hover, setHover] = useState<string | null>(null);
  const title = t('Site.Comparisons.Demo.Heat.Title');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">{title}</p>
      <p className="sh-mute m-0 mb-2 text-xs">
        {hover ?? t('Site.Comparisons.Demo.Heat.Hover.Hint')}
      </p>
      <div
        role="img"
        aria-label={title}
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
                setHover(
                  t('Site.Comparisons.Demo.Heat.Cell.Label', {
                    day: t(DAYS[d] ?? 'Site.Comparisons.Demo.Day.Mon.Label'),
                    hour: String(h).padStart(2, '0'),
                    n: v,
                  }),
                )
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
const MONTHS: ComparisonKey[] = [
  'Site.Comparisons.Demo.Month.Jan.Label',
  'Site.Comparisons.Demo.Month.Feb.Label',
  'Site.Comparisons.Demo.Month.Mar.Label',
  'Site.Comparisons.Demo.Month.Apr.Label',
  'Site.Comparisons.Demo.Month.May.Label',
  'Site.Comparisons.Demo.Month.Jun.Label',
  'Site.Comparisons.Demo.Month.Jul.Label',
  'Site.Comparisons.Demo.Month.Aug.Label',
  'Site.Comparisons.Demo.Month.Sep.Label',
  'Site.Comparisons.Demo.Month.Oct.Label',
  'Site.Comparisons.Demo.Month.Nov.Label',
  'Site.Comparisons.Demo.Month.Dec.Label',
];

function ShLine() {
  const t = useComparisonT();
  const [i, setI] = useState<number | null>(null);
  const w = 320;
  const h = 140;
  const px = (k: number) => 8 + (k / 11) * (w - 16);
  const py = (v: number) => h - ((v - 60) / 190) * h;
  const path = (vs: number[]) =>
    vs.map((v, k) => `${k ? 'L' : 'M'}${px(k).toFixed(1)},${py(v).toFixed(1)}`).join('');
  const title = t('Site.Comparisons.Demo.Line.Title');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">{title}</p>
      <p className="sh-mute m-0 mb-2 text-xs">
        {i === null
          ? t('Site.Comparisons.Demo.Line.Hover.Hint')
          : t('Site.Comparisons.Demo.Line.Value', {
              month: t(MONTHS[i] ?? 'Site.Comparisons.Demo.Month.Jan.Label'),
              web: web[i] ?? 0,
              app: app[i] ?? 0,
            })}
      </p>
      <svg
        viewBox={`0 0 ${w} ${h + 18}`}
        role="img"
        aria-label={t('Site.Comparisons.Demo.Line.Aria')}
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
            {t(MONTHS[k] ?? 'Site.Comparisons.Demo.Month.Jan.Label')}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function ShadcnData2() {
  const t = useComparisonT();
  return (
    <>
      <Pair
        title={t('Site.Comparisons.Demo.Heat.Pair.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <Heatmap
            title={t('Site.Comparisons.Demo.Heat.Title')}
            grid={grid}
            unit={t('Site.Comparisons.Demo.Heat.Unit')}
          />
        }
        other={<ShHeat />}
      />
      <Pair
        title={t('Site.Comparisons.Demo.Line.Pair.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <XYChart
            kind="line"
            data={{
              title: t('Site.Comparisons.Demo.Line.Title'),
              xs,
              xLabel: (x) => t(MONTHS[Math.round(x)] ?? 'Site.Comparisons.Demo.Month.Jan.Label'),
              series: [
                { id: 'web', name: 'Web', values: web },
                { id: 'app', name: t('Site.Comparisons.Demo.Series.App.Label'), values: app },
              ],
            }}
          />
        }
        other={<ShLine />}
      />
    </>
  );
}

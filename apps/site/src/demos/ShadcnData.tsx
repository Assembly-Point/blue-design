import { BarChart, DataTable, Donut, Meter, Sparkline, StatTile } from '@blue-design/charts';
import { Button } from '@blue-design/ui';
import { ArrowUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type ComparisonKey, useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';
import { ShadcnData2 } from './ShadcnData2';

const NAME = 'shadcn/ui';
const THEME = 'sh';

/** Day and source ids are fixed; their labels are message keys looked up at render time. */
const DAYS: { id: string; label: ComparisonKey }[] = [
  { id: 'Mon', label: 'Site.Comparisons.Demo.Day.Mon.Label' },
  { id: 'Tue', label: 'Site.Comparisons.Demo.Day.Tue.Label' },
  { id: 'Wed', label: 'Site.Comparisons.Demo.Day.Wed.Label' },
  { id: 'Thu', label: 'Site.Comparisons.Demo.Day.Thu.Label' },
  { id: 'Fri', label: 'Site.Comparisons.Demo.Day.Fri.Label' },
  { id: 'Sat', label: 'Site.Comparisons.Demo.Day.Sat.Label' },
  { id: 'Sun', label: 'Site.Comparisons.Demo.Day.Sun.Label' },
];
const VALUES = [420, 510, 480, 620, 700, 380, 260];
const SOURCES: { id: string; label: ComparisonKey; value: number }[] = [
  { id: 'a', label: 'Site.Comparisons.Demo.Source.Direct.Label', value: 48 },
  { id: 'b', label: 'Site.Comparisons.Demo.Source.Search.Label', value: 31 },
  { id: 'c', label: 'Site.Comparisons.Demo.Source.Social.Label', value: 14 },
  { id: 'd', label: 'Site.Comparisons.Demo.Source.Other.Label', value: 7 },
];
const trend = [12, 18, 14, 22, 19, 27, 31, 28, 36, 41];

const columns: { key: string; label: ComparisonKey; numeric?: boolean }[] = [
  { key: 'name', label: 'Site.Comparisons.Demo.Data.Customer.Label' },
  { key: 'plan', label: 'Site.Comparisons.Demo.Data.Plan.Label' },
  { key: 'seats', label: 'Site.Comparisons.Demo.Column.Seats.Label', numeric: true },
  { key: 'mrr', label: 'Site.Comparisons.Demo.Data.Mrr.Label', numeric: true },
];
const rows = [
  { name: 'Acme Inc', plan: 'Team', seats: 24, mrr: 480 },
  { name: 'Globex', plan: 'Enterprise', seats: 120, mrr: 3600 },
  { name: 'Initech', plan: 'Starter', seats: 5, mrr: 50 },
  { name: 'Umbrella', plan: 'Team', seats: 40, mrr: 800 },
  { name: 'Hooli', plan: 'Enterprise', seats: 300, mrr: 9000 },
];
type Row = (typeof rows)[number];

function ShTable() {
  const t = useComparisonT();
  const [sort, setSort] = useState<{ key: keyof Row; dir: 1 | -1 } | null>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const { key, dir } = sort;
    return [...rows].sort((a, b) => (a[key] > b[key] ? dir : a[key] < b[key] ? -dir : 0));
  }, [sort]);
  const toggle = (key: keyof Row) =>
    setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));
  return (
    <table className="sh-d-table">
      <caption className="sr-only">{t('Site.Comparisons.Demo.Data.Customers.Caption')}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th
              key={c.key}
              scope="col"
              data-num={c.numeric ? '' : undefined}
              aria-sort={
                sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'
              }
            >
              <button
                type="button"
                className="sh-d-sort"
                onClick={() => toggle(c.key as keyof Row)}
              >
                {t(c.label)}
                <ArrowUpDown className="size-3" aria-hidden="true" />
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((r) => (
          <tr key={r.name}>
            <td>{r.name}</td>
            <td>{r.plan}</td>
            <td data-num="">{r.seats}</td>
            <td data-num="">{r.mrr.toLocaleString('en-US')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ShBars() {
  const t = useComparisonT();
  const [hover, setHover] = useState<string | null>(null);
  const w = 320;
  const h = 160;
  const bw = w / DAYS.length;
  const bars = DAYS.map((d, i) => ({ id: d.id, label: t(d.label), value: VALUES[i] ?? 0 }));
  const active = bars.find((b) => b.id === hover);
  const title = t('Site.Comparisons.Demo.Data.Orders.Title');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">{title}</p>
      <p className="sh-mute m-0 mb-2 text-xs">
        {active
          ? t('Site.Comparisons.Demo.Data.Bar.Value', { label: active.label, value: active.value })
          : t('Site.Comparisons.Demo.Data.Bar.Hint')}
      </p>
      <svg viewBox={`0 0 ${w} ${h + 18}`} role="img" aria-label={title} className="w-full">
        {bars.map((b, i) => {
          const bh = (b.value / 800) * h;
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: pointer-only extra, values are in the text
            <g key={b.id} onMouseEnter={() => setHover(b.id)} onMouseLeave={() => setHover(null)}>
              <rect
                className="sh-d-bar"
                x={i * bw + 6}
                y={h - bh}
                width={bw - 12}
                height={bh}
                rx={4}
              />
              <text className="sh-d-axis" x={i * bw + bw / 2} y={h + 14} textAnchor="middle">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const SLICE = ['#2563eb', '#60a5fa', '#a1a1aa', '#d4d4d8'];
function ShDonut() {
  const t = useComparisonT();
  const total = SOURCES.reduce((s, d) => s + d.value, 0);
  const r = 40;
  const c = 2 * Math.PI * r;
  let off = 0;
  const title = t('Site.Comparisons.Demo.Data.Traffic.Title');
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">{title}</p>
      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 100 100" width={120} height={120} role="img" aria-label={title}>
          {SOURCES.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <circle
                key={d.id}
                className="sh-d-slice"
                cx={50}
                cy={50}
                r={r}
                fill="none"
                stroke={SLICE[i]}
                strokeWidth={14}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-off}
                transform="rotate(-90 50 50)"
              />
            );
            off += len;
            return el;
          })}
        </svg>
        <ul className="m-0 list-none space-y-1 p-0 text-xs">
          {SOURCES.map((d, i) => (
            <li key={d.id} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: SLICE[i] }} />
              {t(d.label)}{' '}
              <span className="sh-mute">
                {t('Site.Comparisons.Demo.Percent.Value', { n: d.value })}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ShSpark({ values }: { values: number[] }) {
  const w = 96;
  const h = 28;
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  const pts = values.map(
    (v, i) => `${(i / (values.length - 1)) * w},${h - 2 - ((v - lo) / (hi - lo)) * (h - 4)}`,
  );
  return (
    <svg width={w} height={h} aria-hidden="true">
      <polyline points={pts.join(' ')} fill="none" stroke="#2563eb" strokeWidth={2} />
    </svg>
  );
}

const bump = (x: number) => (x >= 90 ? 10 : x + 20);

function ShProgress() {
  const t = useComparisonT();
  const [v, setV] = useState(66);
  return (
    <div className="space-y-3">
      <div className="sh-row text-sm">
        <span>{t('Site.Comparisons.Demo.Storage.Used.Label')}</span>
        <span className="sh-mute">{t('Site.Comparisons.Demo.Percent.Value', { n: v })}</span>
      </div>
      <div
        className="sh-d-progress"
        role="progressbar"
        aria-label={t('Site.Comparisons.Demo.Storage.Used.Label')}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${v}%` }} />
      </div>
      <button type="button" className="sh-btn" data-v="outline" onClick={() => setV(bump)}>
        {t('Site.Comparisons.Demo.Storage.Add.Action')}
      </button>
    </div>
  );
}

function MeterDemo() {
  const t = useComparisonT();
  const [used, setUsed] = useState(66);
  return (
    <div className="space-y-3">
      <Meter
        label={t('Site.Comparisons.Demo.Storage.Used.Label')}
        value={used}
        warn={70}
        bad={90}
        format={(x) => t('Site.Comparisons.Demo.Percent.Value', { n: x })}
      />
      <Button variant="secondary" onClick={() => setUsed(bump)}>
        {t('Site.Comparisons.Demo.Storage.Add.Action')}
      </Button>
    </div>
  );
}

export function ShadcnData() {
  const t = useComparisonT();
  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold">{t('Site.Comparisons.More.Data.Heading')}</h2>
      <Pair
        title={t('Site.Comparisons.Demo.Data.Table.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <DataTable
            caption={t('Site.Comparisons.Demo.Data.Customers.Caption')}
            columns={columns.map((c) => ({ ...c, label: t(c.label) }))}
            rows={rows}
          />
        }
        other={<ShTable />}
      />
      <Pair
        title={t('Site.Comparisons.Demo.Data.Bar.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <BarChart
            title={t('Site.Comparisons.Demo.Data.Orders.Title')}
            data={DAYS.map((d, i) => ({ id: d.id, label: t(d.label), value: VALUES[i] ?? 0 }))}
          />
        }
        other={<ShBars />}
      />
      <Pair
        title={t('Site.Comparisons.Demo.Data.Donut.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <Donut
            title={t('Site.Comparisons.Demo.Data.Traffic.Title')}
            data={SOURCES.map((d) => ({ ...d, label: t(d.label) }))}
          />
        }
        other={<ShDonut />}
      />
      <Pair
        title={t('Site.Comparisons.Demo.Data.Sparkline.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold tabular-nums">41</span>
            <Sparkline values={trend} label={t('Site.Comparisons.Demo.Data.Signups.Label')} area />
          </div>
        }
        other={
          <div className="flex items-center gap-3">
            <span className="sh-d-big">41</span>
            <ShSpark values={trend} />
          </div>
        }
      />
      <Pair
        title={t('Site.Comparisons.Demo.Data.Stat.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={
          <StatTile
            label={t('Site.Comparisons.Demo.Data.Revenue.Label')}
            value="45,231"
            unit="$"
            delta={20.1}
            trend={trend}
          />
        }
        other={
          <div className="sh-d-card space-y-1">
            <div className="sh-row">
              <span className="sh-d-title">{t('Site.Comparisons.Demo.Data.Total.Label')}</span>
              <span className="sh-d-badge">+20.1%</span>
            </div>
            <div className="sh-d-big">$45,231</div>
            <p className="sh-mute m-0 text-xs">{t('Site.Comparisons.Demo.Data.Delta.Label')}</p>
          </div>
        }
      />
      <Pair
        title={t('Site.Comparisons.Demo.Data.Meter.Title')}
        name={NAME}
        themeClass={THEME}
        blueDesign={<MeterDemo />}
        other={<ShProgress />}
      />
      <ShadcnData2 />
    </div>
  );
}

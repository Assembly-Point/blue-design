import { BarChart, DataTable, Donut, Meter, Sparkline, StatTile } from '@apds/charts';
import { Button } from '@apds/ui';
import { ArrowUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Pair } from './Pair';
import { ShadcnData2 } from './ShadcnData2';

const NAME = 'shadcn/ui';
const THEME = 'sh';

const bars = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((l, i) => ({
  id: l,
  label: l,
  value: [420, 510, 480, 620, 700, 380, 260][i] ?? 0,
}));
const share = [
  { id: 'a', label: 'Direct', value: 48 },
  { id: 'b', label: 'Search', value: 31 },
  { id: 'c', label: 'Social', value: 14 },
  { id: 'd', label: 'Other', value: 7 },
];
const trend = [12, 18, 14, 22, 19, 27, 31, 28, 36, 41];

const columns = [
  { key: 'name', label: 'Customer' },
  { key: 'plan', label: 'Plan' },
  { key: 'seats', label: 'Seats', numeric: true },
  { key: 'mrr', label: 'MRR ($)', numeric: true },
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
      <caption className="sr-only">Customers</caption>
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
                {c.label}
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
  const [hover, setHover] = useState<string | null>(null);
  const w = 320;
  const h = 160;
  const bw = w / bars.length;
  const active = bars.find((b) => b.id === hover);
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">Orders per weekday</p>
      <p className="sh-mute m-0 mb-2 text-xs">
        {active ? `${active.label}: ${active.value}` : 'Hover a bar'}
      </p>
      <svg
        viewBox={`0 0 ${w} ${h + 18}`}
        role="img"
        aria-label="Orders per weekday"
        className="w-full"
      >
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
  const total = share.reduce((s, d) => s + d.value, 0);
  const r = 40;
  const c = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="sh-d-card">
      <p className="sh-d-title">Traffic sources</p>
      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 100 100" width={120} height={120} role="img" aria-label="Traffic sources">
          {share.map((d, i) => {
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
          {share.map((d, i) => (
            <li key={d.id} className="flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ background: SLICE[i] }} />
              {d.label} <span className="sh-mute">{d.value}%</span>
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
  const [v, setV] = useState(66);
  return (
    <div className="space-y-3">
      <div className="sh-row text-sm">
        <span>Storage used</span>
        <span className="sh-mute">{v}%</span>
      </div>
      <div
        className="sh-d-progress"
        role="progressbar"
        aria-label="Storage used"
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${v}%` }} />
      </div>
      <button type="button" className="sh-btn" data-v="outline" onClick={() => setV(bump)}>
        Add 20%
      </button>
    </div>
  );
}

function MeterDemo() {
  const [used, setUsed] = useState(66);
  return (
    <div className="space-y-3">
      <Meter label="Storage used" value={used} warn={70} bad={90} format={(x) => `${x}%`} />
      <Button variant="secondary" onClick={() => setUsed(bump)}>
        Add 20%
      </Button>
    </div>
  );
}

export function ShadcnData() {
  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold">More shadcn/ui comparisons: data</h2>
      <Pair
        title="Data table (sortable)"
        name={NAME}
        themeClass={THEME}
        apds={<DataTable caption="Customers" columns={columns} rows={rows} />}
        other={<ShTable />}
      />
      <Pair
        title="Bar chart"
        name={NAME}
        themeClass={THEME}
        apds={<BarChart title="Orders per weekday" data={bars} />}
        other={<ShBars />}
      />
      <Pair
        title="Donut chart"
        name={NAME}
        themeClass={THEME}
        apds={<Donut title="Traffic sources" data={share} />}
        other={<ShDonut />}
      />
      <Pair
        title="Sparkline"
        name={NAME}
        themeClass={THEME}
        apds={
          <div className="flex items-center gap-3">
            <span className="text-2xl font-semibold tabular-nums">41</span>
            <Sparkline values={trend} label="Signups trend, rising" area />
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
        title="Stat tile"
        name={NAME}
        themeClass={THEME}
        apds={<StatTile label="Revenue" value="45,231" unit="$" delta={20.1} trend={trend} />}
        other={
          <div className="sh-d-card space-y-1">
            <div className="sh-row">
              <span className="sh-d-title">Total Revenue</span>
              <span className="sh-d-badge">+20.1%</span>
            </div>
            <div className="sh-d-big">$45,231</div>
            <p className="sh-mute m-0 text-xs">+20.1% from last month</p>
          </div>
        }
      />
      <Pair
        title="Meter and progress"
        name={NAME}
        themeClass={THEME}
        apds={<MeterDemo />}
        other={<ShProgress />}
      />
      <ShadcnData2 />
    </div>
  );
}

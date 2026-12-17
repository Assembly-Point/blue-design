import { DataTable, Meter } from '@apds/charts';
import { ErrorBlock } from '@apds/feedback';
import { Tabs } from '@apds/shell';
import { Bell, Settings, Users } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import './antd-look.css';
import './chakra-look.css';
import './mui-look.css';
import { Pair } from './Pair';

const SYSTEMS = [
  { name: 'MUI', cls: 'mui', p: 'mui-x' },
  { name: 'Ant Design', cls: 'antd', p: 'antd-x' },
  { name: 'Chakra UI', cls: 'chakra', p: 'chakra-x' },
] as const;

const TABS = [
  { id: 'overview', label: 'Overview', body: 'Project summary and recent activity.' },
  { id: 'team', label: 'Team', body: 'Four members, two pending invitations.' },
  { id: 'settings', label: 'Settings', body: 'Notifications, billing and access.' },
];
const ICONS = [
  <Bell key="b" size={16} />,
  <Users key="u" size={16} />,
  <Settings key="s" size={16} />,
];

const COLS = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
  { key: 'seats', label: 'Seats', numeric: true },
];
const ROWS = [
  { name: 'Ada', role: 'Admin', seats: 12 },
  { name: 'Grace', role: 'Editor', seats: 8 },
  { name: 'Linus', role: 'Viewer', seats: 3 },
];

function LookTabs({ p, label }: { p: string; label: string }) {
  const [id, setId] = useState('overview');
  const order = TABS.map((t) => t.id);
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setId(order[(order.indexOf(id) + d + order.length) % order.length] ?? id);
  };
  return (
    <div>
      <div className={`${p}-tabs`} role="tablist" aria-label={label} onKeyDown={onKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${p}-${t.id}`}
            aria-selected={id === t.id}
            aria-controls={`${p}-panel`}
            tabIndex={id === t.id ? 0 : -1}
            onClick={() => setId(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        className={`${p}-panel`}
        role="tabpanel"
        id={`${p}-panel`}
        aria-labelledby={`${p}-${id}`}
      >
        {TABS.find((t) => t.id === id)?.body}
      </div>
    </div>
  );
}

function LookAlert({ p }: { p: string }) {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button type="button" className="underline" onClick={() => setOpen(true)}>
        Show alert again
      </button>
    );
  }
  return (
    <div className={`${p}-alert`} role="alert">
      <span>Could not save changes: network unreachable.</span>
      <button type="button" aria-label="Dismiss alert" onClick={() => setOpen(false)}>
        Close
      </button>
    </div>
  );
}

function LookTable({ p }: { p: string }) {
  return (
    <table className={`${p}-table`}>
      <caption className="sr-only">Team members</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Role</th>
          <th scope="col" data-n>
            Seats
          </th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r.name}>
            <td>{r.name}</td>
            <td>{r.role}</td>
            <td data-n>{r.seats}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LookBar({ p }: { p: string }) {
  const [v, setV] = useState(64);
  return (
    <div>
      <div className={`${p}-bar-label`}>
        <span id={`${p}-bar`}>Storage</span>
        <span>{v} %</span>
      </div>
      <div
        className={`${p}-bar`}
        role="progressbar"
        aria-labelledby={`${p}-bar`}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${v}%` }} />
      </div>
      <input
        type="range"
        aria-label="Set storage used"
        className="mt-3 w-full"
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
      />
    </div>
  );
}

function ApdsTabs() {
  const [id, setId] = useState('overview');
  return (
    <div>
      <Tabs
        label="Project sections"
        active={id}
        onSelect={setId}
        tabs={TABS.map((t, i) => ({ id: t.id, label: t.label, icon: ICONS[i] }))}
      />
      <p className="mt-3 text-sm">{TABS.find((t) => t.id === id)?.body}</p>
    </div>
  );
}

export function OthersMore() {
  return (
    <div>
      <h2 className="mb-3 mt-10 text-xl font-semibold">
        More comparisons: MUI, Ant Design and Chakra UI
      </h2>
      {SYSTEMS.map((s) => (
        <div key={s.cls}>
          <Pair
            title={`Tabs (${s.name})`}
            name={s.name}
            themeClass={s.cls}
            apds={<ApdsTabs />}
            other={<LookTabs p={s.p} label={`${s.name} sections`} />}
          />
          <Pair
            title={`Alert (${s.name})`}
            name={s.name}
            themeClass={s.cls}
            apds={<ErrorBlock error={new Error('Could not save changes: network unreachable.')} />}
            other={<LookAlert p={s.p} />}
          />
          <Pair
            title={`Table (${s.name})`}
            name={s.name}
            themeClass={s.cls}
            apds={<DataTable caption="Team members" columns={COLS} rows={ROWS} />}
            other={<LookTable p={s.p} />}
          />
          <Pair
            title={`Progress (${s.name})`}
            name={s.name}
            themeClass={s.cls}
            apds={<Meter label="Storage" value={64} warn={75} bad={90} format={(v) => `${v} %`} />}
            other={<LookBar p={s.p} />}
          />
        </div>
      ))}
    </div>
  );
}

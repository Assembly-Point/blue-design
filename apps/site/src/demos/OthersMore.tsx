import { DataTable, Meter } from '@blue-design/charts';
import { ErrorBlock } from '@blue-design/feedback';
import { Tabs } from '@blue-design/shell';
import { Bell, Settings, Users } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import './antd-look.css';
import './chakra-look.css';
import './mui-look.css';
import { type ComparisonKey, useComparisonT } from './catalog.comparisons';
import { Pair } from './Pair';

const SYSTEMS = [
  { name: 'MUI', cls: 'mui', p: 'mui-x' },
  { name: 'Ant Design', cls: 'antd', p: 'antd-x' },
  { name: 'Chakra UI', cls: 'chakra', p: 'chakra-x' },
] as const;

/** Tab ids and labels are message keys: the text is looked up at render time. */
const TABS = [
  {
    id: 'overview',
    label: 'Site.Comparisons.Demo.Tabs.Overview.Label',
    body: 'Site.Comparisons.Demo.Tabs.Overview.Body',
  },
  {
    id: 'team',
    label: 'Site.Comparisons.Demo.Tabs.Team.Label',
    body: 'Site.Comparisons.Demo.Tabs.Team.Body',
  },
  {
    id: 'settings',
    label: 'Site.Comparisons.Demo.Tabs.Settings.Label',
    body: 'Site.Comparisons.Demo.Tabs.Settings.Body',
  },
] as const;
const ICONS = [
  <Bell key="b" size={16} />,
  <Users key="u" size={16} />,
  <Settings key="s" size={16} />,
];

const ROWS: { name: string; role: ComparisonKey; seats: number }[] = [
  { name: 'Ada', role: 'Site.Comparisons.Demo.Role.Admin', seats: 12 },
  { name: 'Grace', role: 'Site.Comparisons.Demo.Role.Editor', seats: 8 },
  { name: 'Linus', role: 'Site.Comparisons.Demo.Role.Viewer', seats: 3 },
];

function LookTabs({ p, label }: { p: string; label: string }) {
  const t = useComparisonT();
  const [id, setId] = useState<string>('overview');
  const order: string[] = TABS.map((tab) => tab.id);
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setId(order[(order.indexOf(id) + d + order.length) % order.length] ?? id);
  };
  return (
    <div>
      <div className={`${p}-tabs`} role="tablist" aria-label={label} onKeyDown={onKey}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${p}-${tab.id}`}
            aria-selected={id === tab.id}
            aria-controls={`${p}-panel`}
            tabIndex={id === tab.id ? 0 : -1}
            onClick={() => setId(tab.id)}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>
      <div
        className={`${p}-panel`}
        role="tabpanel"
        id={`${p}-panel`}
        aria-labelledby={`${p}-${id}`}
      >
        {t(TABS.find((tab) => tab.id === id)?.body ?? TABS[0].body)}
      </div>
    </div>
  );
}

function LookAlert({ p }: { p: string }) {
  const t = useComparisonT();
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button type="button" className="underline" onClick={() => setOpen(true)}>
        {t('Site.Comparisons.Demo.Alert.Again.Action')}
      </button>
    );
  }
  return (
    <div className={`${p}-alert`} role="alert">
      <span>{t('Site.Comparisons.Demo.Alert.Message')}</span>
      <button
        type="button"
        aria-label={t('Site.Comparisons.Demo.Alert.Dismiss.Label')}
        onClick={() => setOpen(false)}
      >
        {t('Site.Comparisons.Demo.Alert.Close.Action')}
      </button>
    </div>
  );
}

function LookTable({ p }: { p: string }) {
  const t = useComparisonT();
  return (
    <table className={`${p}-table`}>
      <caption className="sr-only">{t('Site.Comparisons.Demo.Team.Caption')}</caption>
      <thead>
        <tr>
          <th scope="col">{t('Site.Comparisons.Demo.Column.Name.Label')}</th>
          <th scope="col">{t('Site.Comparisons.Demo.Column.Role.Label')}</th>
          <th scope="col" data-n>
            {t('Site.Comparisons.Demo.Column.Seats.Label')}
          </th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r.name}>
            <td>{r.name}</td>
            <td>{t(r.role)}</td>
            <td data-n>{r.seats}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LookBar({ p }: { p: string }) {
  const t = useComparisonT();
  const [v, setV] = useState(64);
  return (
    <div>
      <div className={`${p}-bar-label`}>
        <span id={`${p}-bar`}>{t('Site.Comparisons.Demo.Storage.Label')}</span>
        <span>{t('Site.Comparisons.Demo.Percent.Value', { n: v })}</span>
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
        aria-label={t('Site.Comparisons.Demo.Storage.Set.Label')}
        className="mt-3 w-full"
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
      />
    </div>
  );
}

function BlueDesignTabs() {
  const t = useComparisonT();
  const [id, setId] = useState<string>('overview');
  return (
    <div>
      <Tabs
        label={t('Site.Comparisons.Demo.Tabs.Sections.Label')}
        active={id}
        onSelect={setId}
        tabs={TABS.map((tab, i) => ({ id: tab.id, label: t(tab.label), icon: ICONS[i] }))}
      />
      <p className="mt-3 text-sm">{t(TABS.find((tab) => tab.id === id)?.body ?? TABS[0].body)}</p>
    </div>
  );
}

export function OthersMore() {
  const t = useComparisonT();
  const columns = [
    { key: 'name', label: t('Site.Comparisons.Demo.Column.Name.Label') },
    { key: 'role', label: t('Site.Comparisons.Demo.Column.Role.Label') },
    { key: 'seats', label: t('Site.Comparisons.Demo.Column.Seats.Label'), numeric: true },
  ];
  const rows = ROWS.map((r) => ({ ...r, role: t(r.role) }));
  return (
    <div>
      <h2 className="mb-3 mt-10 text-xl font-semibold">{t('Site.Comparisons.More.Heading')}</h2>
      {SYSTEMS.map((s) => (
        <div key={s.cls}>
          <Pair
            title={t('Site.Comparisons.Demo.Tabs.Title', { name: s.name })}
            name={s.name}
            themeClass={s.cls}
            blueDesign={<BlueDesignTabs />}
            other={
              <LookTabs p={s.p} label={t('Site.Comparisons.Demo.Tabs.Label', { name: s.name })} />
            }
          />
          <Pair
            title={t('Site.Comparisons.Demo.Alert.Title', { name: s.name })}
            name={s.name}
            themeClass={s.cls}
            blueDesign={<ErrorBlock error={new Error(t('Site.Comparisons.Demo.Alert.Message'))} />}
            other={<LookAlert p={s.p} />}
          />
          <Pair
            title={t('Site.Comparisons.Demo.Table.Title', { name: s.name })}
            name={s.name}
            themeClass={s.cls}
            blueDesign={
              <DataTable
                caption={t('Site.Comparisons.Demo.Team.Caption')}
                columns={columns}
                rows={rows}
              />
            }
            other={<LookTable p={s.p} />}
          />
          <Pair
            title={t('Site.Comparisons.Demo.Progress.Title', { name: s.name })}
            name={s.name}
            themeClass={s.cls}
            blueDesign={
              <Meter
                label={t('Site.Comparisons.Demo.Storage.Label')}
                value={64}
                warn={75}
                bad={90}
                format={(v) => t('Site.Comparisons.Demo.Percent.Value', { n: v })}
              />
            }
            other={<LookBar p={s.p} />}
          />
        </div>
      ))}
    </div>
  );
}

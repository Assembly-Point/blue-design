/**
 * DashboardPanels.tsx: harvest progress, the weather strip, the next tasks and the buyers of the dashboard.
 *
 * Where it lives: apps/site/src/farm, widgets of Dashboard.tsx.
 * What it does: shows how far the season harvest is with its end date, five days of weather with the frost
 * risk of each night, the open tasks (from TASKS) in a sortable table, and the buyers by weekly volume.
 * Gotcha: frost risk is shown as a word and an icon-bearing alert, never by colour alone. Everything is a
 * deterministic sample (dashboardData.ts), so the numbers match the other pages and never jump.
 */
import { BarList, DataTable, Sparkline, useResizeObserver } from '@blue-design/charts';
import { Alert, Badge, type BadgeTone, Progress } from '@blue-design/ui';
import { CloudRain, CloudSun, Sun, Wind } from 'lucide-react';
import { useMemo } from 'react';
import { useLang } from '../useLang';
import { useFarmT } from './catalog.farm';
import {
  buyersByVolume,
  coldestNight,
  dayAt,
  FROST_ALARM_C,
  type FrostRisk,
  forecastKg,
  frostRisk,
  harvestProgress,
  hourlyToday,
  nextTasks,
  OUTLOOK,
  pickedKg,
  type WeatherDay,
} from './dashboardData';
import { Card } from './dashboardUi';
import { FIELDS, type Field, L, type Stage } from './domain';
import { farmFormat } from './format';
import { Ds } from './xray';

const FIELD_TONE: Record<Field['status'], BadgeTone> = {
  harvesting: 'ok',
  fruiting: 'accent',
  flowering: 'warn',
  dormant: 'neutral',
  resting: 'neutral',
};
const FIELD_KEY = {
  dormant: 'Site.Farm.Status.Dormant.Label',
  flowering: 'Site.Farm.Status.Flowering.Label',
  fruiting: 'Site.Farm.Status.Fruiting.Label',
  harvesting: 'Site.Farm.Status.Harvesting.Label',
  resting: 'Site.Farm.Status.Resting.Label',
} as const;

export function HarvestCard() {
  const t = useFarmT();
  const f = farmFormat(useLang());
  const h = useMemo(harvestProgress, []);
  return (
    <Card title={t('Site.Farm.Harvest.Title')}>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <span className="tabular-nums text-[var(--ap-text)]">
            {t('Site.Farm.Harvest.Total.Description', {
              picked: f.num(h.pickedKg),
              total: f.num(h.forecastKg),
            })}
          </span>
          <strong className="tabular-nums">
            {t('Site.Farm.Harvest.Percent.Label', { pct: h.pct })}
          </strong>
        </div>
        <Ds name="Progress">
          <Progress
            value={h.pickedKg}
            max={h.forecastKg}
            label={t('Site.Farm.Harvest.Progress.Label')}
          />
        </Ds>
        <p className="m-0 text-xs text-[var(--ap-text-muted)]">
          {h.etaDays > 0
            ? t('Site.Farm.Harvest.Eta.Label', {
                date: f.longDate(h.etaMs),
                rate: f.num(h.ratePerDay),
              })
            : t('Site.Farm.Harvest.Done.Label')}
        </p>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {FIELDS.map((field) => {
          const share = forecastKg(field) > 0 ? (pickedKg(field) / forecastKg(field)) * 100 : 0;
          return (
            <li
              key={field.id}
              className="flex items-center gap-2 border-t border-[var(--ap-border)] py-1.5 text-sm"
            >
              <span className="min-w-0 flex-1">{field.name}</span>
              {share > 0 && (
                <span className="text-xs tabular-nums text-[var(--ap-text-muted)]">
                  {t('Site.Farm.Harvest.Percent.Label', { pct: Math.round(share) })}
                </span>
              )}
              <Badge tone={FIELD_TONE[field.status]}>{t(FIELD_KEY[field.status])}</Badge>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Card width under which the task table becomes a list. */
const TABLE_MIN_WIDTH = 480;

const FROST_BADGE: Record<FrostRisk, { tone: BadgeTone; key: string }> = {
  low: { tone: 'ok', key: 'Site.Farm.Frost.Low.Label' },
  watch: { tone: 'warn', key: 'Site.Farm.Frost.Watch.Label' },
  high: { tone: 'bad', key: 'Site.Farm.Frost.High.Label' },
};
const FROST_TONE = { low: 'success', watch: 'warning', high: 'danger' } as const;

function WeatherIcon({ day }: { day: WeatherDay }) {
  const Icon =
    day.rainMm >= 8 ? CloudRain : day.windKmh >= 25 ? Wind : day.rainMm > 0 ? CloudSun : Sun;
  return <Icon aria-hidden className="size-5 text-[var(--ap-text-muted)]" />;
}

export function WeatherCard() {
  const t = useFarmT();
  const f = farmFormat(useLang());
  const cold = coldestNight();
  const hourly = useMemo(hourlyToday, []);
  const vars = {
    lo: cold.day.loC,
    day: f.weekday(dayAt(-cold.day.ahead)),
    threshold: FROST_ALARM_C,
  };
  const alertKey = { low: 'Low', watch: 'Watch', high: 'High' }[cold.risk];
  return (
    <Card title={t('Site.Farm.Weather.Title')}>
      <Ds name="Alert">
        <Alert
          tone={FROST_TONE[cold.risk]}
          title={t(`Site.Farm.Frost.${alertKey}.Title` as 'Site.Farm.Frost.Low.Title', vars)}
        >
          {t(`Site.Farm.Frost.${alertKey}.Description` as 'Site.Farm.Frost.Low.Description', vars)}
        </Alert>
      </Ds>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
        {OUTLOOK.map((day) => {
          const risk = FROST_BADGE[frostRisk(day.loC)];
          return (
            <div
              key={day.ahead}
              className="flex flex-col gap-1 rounded-[var(--ap-radius-sm)] border border-[var(--ap-border)] p-2 text-sm"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-medium">
                  {day.ahead === 0
                    ? t('Site.Farm.Weather.Today.Label')
                    : f.weekday(dayAt(-day.ahead))}
                </span>
                <WeatherIcon day={day} />
              </div>
              <span
                className="tabular-nums"
                title={t('Site.Farm.Weather.Range.Label', { hi: day.hiC, lo: day.loC })}
              >
                {day.hiC}°<span className="text-[var(--ap-text-muted)]"> / {day.loC}°</span>
              </span>
              <span className="text-xs tabular-nums text-[var(--ap-text-muted)]">
                {t('Site.Farm.Weather.Rain.Label', { mm: day.rainMm })}
              </span>
              <span className="text-xs tabular-nums text-[var(--ap-text-muted)]">
                {t('Site.Farm.Weather.Wind.Label', { kmh: day.windKmh })}
              </span>
              <Badge tone={risk.tone} className="self-start">
                {t(risk.key as 'Site.Farm.Frost.Low.Label')}
              </Badge>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ap-text-muted)]">
        <Ds name="Sparkline">
          <Sparkline
            values={hourly}
            width={160}
            height={32}
            area
            label={t('Site.Farm.Weather.Hourly.Label')}
            format={(v) => `${v} °C`}
            labels={hourly.map((_, i) => `${i * 3}:00`)}
          />
        </Ds>
        {t('Site.Farm.Weather.Hourly.Label')}
      </div>
    </Card>
  );
}

const STAGE_KEY: Record<Stage, string> = {
  backlog: 'Site.Farm.Stage.Backlog.Label',
  todo: 'Site.Farm.Stage.Todo.Label',
  doing: 'Site.Farm.Stage.Doing.Label',
  review: 'Site.Farm.Stage.Review.Label',
  done: 'Site.Farm.Stage.Done.Label',
};

export function TasksCard() {
  const t = useFarmT();
  const lang = useLang();
  const f = farmFormat(lang);
  const rows = nextTasks(5).map((task) => ({
    task: L(task.title, lang),
    owner: task.owner,
    start: f.shortDate(Date.parse(`${task.start}T12:00:00Z`)),
    stage: t(STAGE_KEY[task.stage] as 'Site.Farm.Stage.Todo.Label'),
  }));
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  // A four-column table does not fit a phone card: a two-line list takes over below this width.
  const wide = size.width === 0 || size.width >= TABLE_MIN_WIDTH;
  return (
    <Card title={t('Site.Farm.Tasks.Title')}>
      <div ref={ref} className="-mb-3 h-0 min-w-0" />
      {rows.length === 0 ? (
        <p className="m-0 text-sm text-[var(--ap-text-muted)]">{t('Site.Farm.Tasks.Empty')}</p>
      ) : !wide ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {rows.map((r) => (
            <li
              key={r.task}
              className="flex items-start justify-between gap-3 border-t border-[var(--ap-border)] py-2 text-sm first:border-t-0"
            >
              <span className="min-w-0">
                <span className="block">{r.task}</span>
                <span className="text-xs text-[var(--ap-text-muted)]">
                  {r.owner}, {r.start}
                </span>
              </span>
              <Badge tone="neutral" className="shrink-0">
                {r.stage}
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <Ds name="DataTable">
          <DataTable
            caption={t('Site.Farm.Tasks.Title')}
            columns={[
              { key: 'task', label: t('Site.Farm.Tasks.Task.Label') },
              { key: 'owner', label: t('Site.Farm.Tasks.Owner.Label') },
              { key: 'start', label: t('Site.Farm.Tasks.Start.Label') },
              { key: 'stage', label: t('Site.Farm.Tasks.Stage.Label') },
            ]}
            rows={rows}
          />
        </Ds>
      )}
    </Card>
  );
}

const KIND_KEY = {
  'co-op': 'Site.Farm.BuyerKind.Coop.Label',
  market: 'Site.Farm.BuyerKind.Market.Label',
  restaurant: 'Site.Farm.BuyerKind.Restaurant.Label',
  'jam maker': 'Site.Farm.BuyerKind.Jam.Label',
} as const;

export function BuyersList() {
  const t = useFarmT();
  const f = farmFormat(useLang());
  const data = buyersByVolume().map((b) => ({
    id: b.id,
    label: t('Site.Farm.Buyer.Label', { name: b.name, kind: t(KIND_KEY[b.kind]) }),
    value: b.kgPerWeek,
  }));
  return (
    <Ds name="BarList">
      <BarList title={t('Site.Farm.Buyers.Title')} data={data} format={f.num} />
    </Ds>
  );
}

/**
 * DashboardCharts.tsx: the yield bar chart and the two soil line charts of the farm dashboard.
 *
 * Where it lives: apps/site/src/farm, widgets of Dashboard.tsx. Charts come from @blue-design/charts.
 * What it does: forecast kilos per field (vertical bars when there is room, a ranked list on a phone, so the
 * field names never crop), and soil pH and moisture lines for the five managed fields over 14 days.
 * Gotcha: a field keeps its colour in both soil charts (series order is the field order), so the same line
 * is the same field everywhere. The charts follow the economy mode through the package's own motion hook.
 */
import { BarChart, BarList, type Datum, useResizeObserver, XYChart } from '@blue-design/charts';
import { useMemo } from 'react';
import { useLang } from '../useLang';
import { useFarmT } from './catalog.farm';
import { dayAt, forecastKg, HISTORY_DAYS, soilSeries, varietyOf } from './dashboardData';
import { FIELDS } from './domain';
import { farmFormat } from './format';
import { Ds } from './xray';

/** Below this width the vertical bars would skip labels, so the ranked list takes over. */
const BAR_MIN_WIDTH = 440;

export function YieldChart() {
  const t = useFarmT();
  const lang = useLang();
  const f = farmFormat(lang);
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const title = t('Site.Farm.Yield.Title');
  const wide = size.width === 0 || size.width >= BAR_MIN_WIDTH;
  const data = useMemo<Datum[]>(
    () =>
      FIELDS.map((field) => {
        const name = varietyOf(field)?.name ?? field.name;
        return {
          id: field.id,
          label: wide
            ? name
            : t('Site.Farm.Yield.Field.Label', { field: field.name, variety: name }),
          value: forecastKg(field),
        };
      }),
    [wide, t],
  );
  return (
    <div ref={ref} className="min-w-0">
      {wide ? (
        <Ds name="BarChart">
          <BarChart title={title} data={data} height={268} format={f.compact} />
        </Ds>
      ) : (
        <Ds name="BarList">
          <BarList title={title} data={data} format={f.num} />
        </Ds>
      )}
    </div>
  );
}

export function SoilCharts() {
  const t = useFarmT();
  const lang = useLang();
  const f = farmFormat(lang);
  const soil = useMemo(soilSeries, []);
  const xs = useMemo(() => Array.from({ length: HISTORY_DAYS }, (_, i) => i), []);
  // x is the day index, 0 the oldest: the label is the calendar day it stands for.
  const xLabel = (x: number) => f.shortDate(dayAt(HISTORY_DAYS - 1 - Math.round(x)));
  const names = soil.map(({ field }) => ({ id: field.id, name: field.name }));
  return (
    <>
      <Ds name="XYChart">
        <XYChart
          height={220}
          data={{
            title: t('Site.Farm.Soil.Ph.Title'),
            xs,
            xLabel,
            yLabel: (y) => y.toFixed(2),
            series: soil.map(({ ph }, i) => ({
              id: names[i]?.id ?? String(i),
              name: names[i]?.name ?? '',
              values: ph,
            })),
          }}
        />
      </Ds>
      <Ds name="XYChart">
        <XYChart
          height={220}
          data={{
            title: t('Site.Farm.Soil.Moisture.Title'),
            xs,
            xLabel,
            yLabel: (y) => `${Math.round(y)}${t('Site.Farm.Soil.Moisture.Unit')}`,
            series: soil.map(({ moisture }, i) => ({
              id: names[i]?.id ?? String(i),
              name: names[i]?.name ?? '',
              values: moisture,
            })),
          }}
        />
      </Ds>
    </>
  );
}

/**
 * DashboardKpis.tsx: the top row of the farm dashboard, five headline numbers with a 14-day trend.
 *
 * Where it lives: apps/site/src/farm, first widget of Dashboard.tsx.
 * What it does: kilos picked today and this season, pies baked, season revenue and open tasks, each in a
 * StatTile wrapped in <Ds> so the design lens names it.
 * Gotcha: the grid is auto-fit, so the tiles reflow by their own width, not the screen width: the same row
 * works embedded at about 1000 px on the landing page and full width on a phone.
 */
import { StatTile } from '@blue-design/charts';
import { useMemo } from 'react';
import { useLang } from '../useLang';
import { useFarmT } from './catalog.farm';
import { kpis } from './dashboardData';
import { FILL } from './dashboardUi';
import { farmFormat } from './format';
import { Ds } from './xray';

export function DashboardKpis() {
  const t = useFarmT();
  const lang = useLang();
  const f = farmFormat(lang);
  const k = useMemo(kpis, []);
  const kg = t('Site.Farm.Kpi.Unit.Kg');
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-3">
      <Ds name="StatTile" className={FILL}>
        <StatTile
          label={t('Site.Farm.Kpi.PickedToday.Label')}
          value={f.num(k.kgToday)}
          unit={kg}
          delta={k.kgDelta}
          trend={k.picksTrend}
        />
      </Ds>
      <Ds name="StatTile" className={FILL}>
        <StatTile
          label={t('Site.Farm.Kpi.PickedSeason.Label')}
          value={f.num(k.kgSeason)}
          unit={kg}
        />
      </Ds>
      <Ds name="StatTile" className={FILL}>
        <StatTile
          label={t('Site.Farm.Kpi.Pies.Label')}
          value={f.num(k.pies)}
          delta={k.piesDelta}
          trend={k.piesTrend}
        />
      </Ds>
      <Ds name="StatTile" className={FILL}>
        <StatTile
          label={t('Site.Farm.Kpi.Revenue.Label')}
          value={f.cad(k.revenueCad)}
          delta={k.revenueDelta}
          trend={k.revenueTrend}
        />
      </Ds>
      <Ds name="StatTile" className={FILL}>
        <StatTile
          label={t('Site.Farm.Kpi.OpenTasks.Label')}
          value={k.openTasks}
          note={t('Site.Farm.Kpi.OpenTasks.Detail', { doing: k.doing, review: k.review })}
        />
      </Ds>
    </div>
  );
}

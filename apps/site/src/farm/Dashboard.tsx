/**
 * Dashboard.tsx: the dashboard composition demo, a page that shows the design system doing real work.
 *
 * Where it lives: apps/site/src/farm. Embedded by the landing page (about 1000 px wide) and usable on a phone.
 * Problem: a dashboard is the densest screen a design system has to carry, so it has to be a believable
 * one made only of design-system components. The sample data is a fictional blueberry farm.
 * What it does: KPI tiles, yield by field, soil pH and moisture, the weather strip with frost risk, harvest
 * progress with its end date, the next tasks and the buyers. Each widget sits in <Ds name=...> so the
 * design lens (xray.tsx) shows which component it is.
 * Gotcha: the numbers are deterministic demo data (dashboardData.ts), labelled as such at the bottom.
 * Layout reflows by viewport (md breakpoint) and by cell width (auto-fit grids), so it never overflows.
 */
import { useFarmT } from './catalog.farm';
import { SoilCharts, YieldChart } from './DashboardCharts';
import { DashboardKpis } from './DashboardKpis';
import { BuyersList, HarvestCard, TasksCard, WeatherCard } from './DashboardPanels';

export function Dashboard() {
  const t = useFarmT();
  return (
    <section aria-label={t('Site.Farm.Dashboard.Label')} className="flex min-w-0 flex-col gap-3">
      <DashboardKpis />
      <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <YieldChart />
        <HarvestCard />
      </div>
      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        <SoilCharts />
      </div>
      <WeatherCard />
      <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <TasksCard />
        <BuyersList />
      </div>
      <p className="m-0 text-xs text-[var(--ap-text-muted)]">
        {t('Site.Farm.Dashboard.Source.Description')}
      </p>
    </section>
  );
}

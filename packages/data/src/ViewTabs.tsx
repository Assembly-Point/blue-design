/**
 * ViewTabs.tsx: a row of saved views above a list ("Tous", "En retard", "Terminés") that filters it.
 *
 * Context: the same records are often read in a few standing views. The tabs sit above the table,
 * and each tab shows how many rows it keeps, so the count is visible before a tab is opened.
 * What it implements: the tabs come from @blue-design/ui LineTabs (arrow keys, Home, End). The
 * active view is written to `?view=` with replaceState, so a reload or a shared link restores it.
 * The children get the rows of the active view inside a tabpanel.
 * Gotcha: the tab buttons are 44 px tall for phone taps, and the row scrolls sideways when the
 * labels do not fit. The view rules live in view-tabs.ts.
 */
import { LineTabs, tabId, tabPanelId } from '@blue-design/ui';
import { type ReactNode, useState } from 'react';
import { pickView, type TableView, viewRows, withView } from './view-tabs';

export interface ViewTabsProps<T> {
  views: readonly TableView<T>[];
  rows: readonly T[];
  /** Accessible name of the tab list. */
  label: string;
  children: (rows: T[], viewId: string) => ReactNode;
}

export function ViewTabs<T>({ views, rows, label, children }: ViewTabsProps<T>) {
  const [active, setActive] = useState(() => pickView(location.search, views));

  const select = (id: string) => {
    setActive(id);
    history.replaceState(
      history.state,
      '',
      `${location.pathname}${withView(location.search, views, id)}${location.hash}`,
    );
  };

  const tabs = views.map((v) => ({
    id: v.id,
    label: `${v.label} (${rows.filter((r) => v.keep(r)).length})`,
  }));

  return (
    <div>
      <LineTabs
        tabs={tabs}
        value={active}
        onChange={select}
        label={label}
        className="[&_[role=tab]]:min-h-11"
      />
      <div role="tabpanel" id={tabPanelId(active)} aria-labelledby={tabId(active)}>
        {children(viewRows(rows, views, active), active)}
      </div>
    </div>
  );
}

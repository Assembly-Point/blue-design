/**
 * view-tabs.ts: the pure rules behind ViewTabs, the row of saved views above a table.
 *
 * Context: an inventory list has views such as "Tous", "En retard" or "Terminés". Each view keeps
 * the rows that match it. The active view lives in the page URL (`?view=<id>`), so a shared link
 * opens the same tab, and a reload restores it.
 * What it implements: pickView reads the active id from a query string (unknown or missing ids
 * fall back to the first view), withView writes it back while keeping the other parameters, and
 * viewRows filters the rows of the active view.
 * Gotcha: the first view is the default and is never written to the URL, so the plain page has no
 * `view` parameter.
 */
export interface TableView<T> {
  id: string;
  label: string;
  /** Keeps the rows that belong to this view. The view "all" can keep everything. */
  keep: (row: T) => boolean;
}

export const VIEW_PARAM = 'view';

/** The active view id from a query string; an unknown or missing id falls back to the first view. */
export function pickView<T>(search: string, views: readonly TableView<T>[]): string {
  const wanted = new URLSearchParams(search).get(VIEW_PARAM);
  return views.find((v) => v.id === wanted)?.id ?? views[0]?.id ?? '';
}

/** The query string with the view set. The default view removes the parameter. */
export function withView<T>(search: string, views: readonly TableView<T>[], id: string): string {
  const params = new URLSearchParams(search);
  if (id === views[0]?.id) params.delete(VIEW_PARAM);
  else params.set(VIEW_PARAM, id);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/** The rows that belong to the view with this id. An unknown id keeps every row. */
export function viewRows<T>(rows: readonly T[], views: readonly TableView<T>[], id: string): T[] {
  const view = views.find((v) => v.id === id);
  return view ? rows.filter((r) => view.keep(r)) : [...rows];
}

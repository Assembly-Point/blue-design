import { describe, expect, it } from 'vitest';
import { pickView, type TableView, viewRows, withView } from './view-tabs';

interface Order {
  id: string;
  late: boolean;
}
const orders: Order[] = [
  { id: 'a', late: true },
  { id: 'b', late: false },
  { id: 'c', late: true },
];
const views: TableView<Order>[] = [
  { id: 'all', label: 'Tous', keep: () => true },
  { id: 'late', label: 'En retard', keep: (o) => o.late },
];

describe('view-tabs', () => {
  it('a view keeps only its rows, and an unknown id keeps every row', () => {
    expect(viewRows(orders, views, 'late').map((o) => o.id)).toEqual(['a', 'c']);
    expect(viewRows(orders, views, 'nope')).toHaveLength(3);
  });

  it('the active view round-trips through the URL and the first view stays out of it', () => {
    const search = withView('?q=cafe', views, 'late');
    expect(new URLSearchParams(search).get('view')).toBe('late');
    expect(new URLSearchParams(search).get('q')).toBe('cafe');
    expect(pickView(search, views)).toBe('late');
    expect(withView(search, views, 'all')).toBe('?q=cafe');
  });

  it('an unknown or missing view parameter falls back to the first view', () => {
    expect(pickView('?view=gone', views)).toBe('all');
    expect(pickView('', views)).toBe('all');
  });
});

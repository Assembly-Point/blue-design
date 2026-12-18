import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ViewTabs } from './ViewTabs';
import type { TableView } from './view-tabs';

interface Order {
  id: string;
  late: boolean;
}
const orders: Order[] = [
  { id: 'A-1', late: true },
  { id: 'B-2', late: false },
  { id: 'C-3', late: true },
];
const views: TableView<Order>[] = [
  { id: 'all', label: 'Tous', keep: () => true },
  { id: 'late', label: 'En retard', keep: (o) => o.late },
];

function Orders() {
  return (
    <ViewTabs views={views} rows={orders} label="Vues">
      {(rows) => (
        <ul>
          {rows.map((o) => (
            <li key={o.id}>{o.id}</li>
          ))}
        </ul>
      )}
    </ViewTabs>
  );
}

const rowIds = () =>
  within(screen.getByRole('tabpanel'))
    .getAllByRole('listitem')
    .map((li) => li.textContent);

afterEach(() => {
  history.replaceState(null, '', '/');
});

describe('ViewTabs', () => {
  it('switching a tab changes the visible rows and the view parameter in the URL', async () => {
    render(<Orders />);
    expect(rowIds()).toEqual(['A-1', 'B-2', 'C-3']);
    await userEvent.click(screen.getByRole('tab', { name: /En retard/ }));
    expect(rowIds()).toEqual(['A-1', 'C-3']);
    expect(new URLSearchParams(location.search).get('view')).toBe('late');
  });

  it('keyboard arrows move to the next view', async () => {
    render(<Orders />);
    screen.getByRole('tab', { name: /Tous/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(rowIds()).toEqual(['A-1', 'C-3']);
  });

  it('a reload of a view link restores the same tab and rows', () => {
    history.replaceState(null, '', '/?view=late');
    render(<Orders />);
    expect(screen.getByRole('tab', { name: /En retard/ }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(rowIds()).toEqual(['A-1', 'C-3']);
  });
});

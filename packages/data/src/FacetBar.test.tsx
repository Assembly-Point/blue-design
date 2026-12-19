import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable } from './DataTable';

interface Row {
  id: string;
  name: string;
  team: string;
}
const rows: Row[] = [
  { id: 'a', name: 'Charlie', team: 'Blue' },
  { id: 'b', name: 'Alice', team: 'Red' },
  { id: 'c', name: 'Bob', team: 'Blue' },
];
const columns = [
  { id: 'name', header: 'Name', accessor: (r: Row) => r.name, sortable: true },
  { id: 'team', header: 'Team', accessor: (r: Row) => r.team, sortable: true },
];

function setup() {
  render(
    <DataTable id="facet-fold" rows={rows} columns={columns} rowId={(r) => r.id} urlSync={false} />,
  );
}

describe('FacetBar fold on phones', () => {
  it('opens and closes the pickers behind one Filters button', async () => {
    setup();
    const toggle = screen.getByRole('button', { name: /^(Filtres|Filters)$/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const panel = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(panel?.querySelector('select')).not.toBeNull();

    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps active filter chips outside the folded panel', async () => {
    setup();
    // Keep the toggle: its name gains the active count once a chip exists.
    const toggle = screen.getByRole('button', { name: /^(Filtres|Filters)$/ });
    await userEvent.click(toggle);
    await userEvent.selectOptions(screen.getAllByRole('combobox')[1] as HTMLElement, 'Blue');

    const chip = screen.getByRole('button', { name: /^(Retirer le filtre|Remove the )/ });
    const panel = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(panel?.contains(chip)).toBe(false);
  });
});

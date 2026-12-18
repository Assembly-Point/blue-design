import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable } from './DataTable';

interface Row {
  id: string;
  name: string;
  age: number;
}
const rows: Row[] = [
  { id: 'a', name: 'Charlie', age: 30 },
  { id: 'b', name: 'Alice', age: 25 },
  { id: 'c', name: 'Bob', age: 41 },
];
const columns = [
  { id: 'name', header: 'Name', accessor: (r: Row) => r.name, sortable: true },
  {
    id: 'age',
    header: 'Age',
    accessor: (r: Row) => r.age,
    sortable: true,
    type: 'number' as const,
  },
];

const names = () =>
  within(screen.getAllByRole('rowgroup')[1] as HTMLElement)
    .getAllByRole('row')
    .map((r) => r.textContent);

function setup() {
  render(
    <DataTable id="people" rows={rows} columns={columns} rowId={(r) => r.id} urlSync={false} />,
  );
  return screen.getByRole('columnheader', { name: /Name/ });
}

describe('DataTable sort header', () => {
  it('starts neutral and keeps the source order', () => {
    const head = setup();
    expect(head.getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Charlie30', 'Alice25', 'Bob41']);
  });

  it('goes ascending, then descending, then clears on each click, and exposes each state in aria-sort', async () => {
    const user = userEvent.setup();
    const head = setup();
    const button = within(head).getByRole('button', { name: 'Name' });
    await user.click(button);
    expect(head.getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Alice25', 'Bob41', 'Charlie30']);
    await user.click(button);
    expect(head.getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Charlie30', 'Bob41', 'Alice25']);
    await user.click(button);
    expect(head.getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['Charlie30', 'Alice25', 'Bob41']);
  });

  it('sorting another column resets the first to neutral', async () => {
    const user = userEvent.setup();
    const head = setup();
    await user.click(within(head).getByRole('button', { name: 'Name' }));
    const age = screen.getByRole('columnheader', { name: /Age/ });
    await user.click(within(age).getByRole('button', { name: 'Age' }));
    expect(head.getAttribute('aria-sort')).toBe('none');
    expect(age.getAttribute('aria-sort')).toBe('ascending');
  });
});

describe('DataTable on a phone', () => {
  it('pins only the first column so it stays in view while the table scrolls sideways', () => {
    setup();
    const name = screen.getByRole('columnheader', { name: /Name/ });
    const age = screen.getByRole('columnheader', { name: /Age/ });
    expect(name.style.position).toBe('sticky');
    expect(name.style.left).toBe('0px');
    expect(age.style.position).toBe('relative');
    const firstCells = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.querySelectorAll('td')[0]);
    for (const cell of firstCells) expect(cell?.className).toContain('sticky');
    const secondCells = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.querySelectorAll('td')[1]);
    for (const cell of secondCells) expect(cell?.className).not.toContain('sticky');
  });

  it('gives the table room for every visible column so none is squeezed out', () => {
    setup();
    const table = screen.getByRole('table');
    expect(table.style.minWidth).toBe(`${columns.length * 120}px`);
  });
});

describe('DataTable group header on a phone', () => {
  it('keeps the group label and its count in view while the table scrolls sideways', () => {
    render(
      <DataTable
        id="people-grouped"
        rows={rows}
        columns={columns}
        rowId={(r) => r.id}
        groupBy={(r) => (r.age > 28 ? 'Senior' : 'Junior')}
        urlSync={false}
      />,
    );
    const toggle = screen.getByRole('button', { name: /Senior/ });
    const sticky = toggle.parentElement as HTMLElement;
    expect(sticky.className).toContain('sticky');
    expect(sticky.className).toContain('left-0');
    expect(sticky.className).toContain('bg-panel');
    expect(sticky.contains(toggle)).toBe(true);
    expect(within(toggle).getByText('2')).toBeTruthy();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SectionSpec } from './fields';
import { Inspector } from './Inspector';

const sections: SectionSpec[] = [
  {
    id: 'plan',
    title: 'Plan',
    fields: [
      { key: 'status', label: 'Statut', type: 'text' },
      { key: 'owner', label: 'Responsable', type: 'text' },
    ],
  },
  {
    id: 'look',
    title: 'Apparence',
    fields: [{ key: 'pinned', label: 'Épinglé', type: 'boolean' }],
  },
];

describe('Inspector section menu', () => {
  it('counts the filled fields of each section', () => {
    render(
      <Inspector
        sections={sections}
        values={{ plan: { status: 'doing' }, look: { pinned: false } }}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText('1/2')).toBeTruthy();
    expect(screen.getByText('0/1')).toBeTruthy();
  });

  it('resets only the section picked from its own menu', async () => {
    const onResetSection = vi.fn();
    render(
      <Inspector
        sections={sections}
        values={{}}
        onChange={() => {}}
        onResetSection={onResetSection}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /Options de la section Apparence/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: /Rétablir la section/ }));
    expect(onResetSection).toHaveBeenCalledWith('look');
  });

  it('omits the reset item when the caller gives no reset handler', async () => {
    render(<Inspector sections={sections} values={{}} onChange={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: /Options de la section Plan/ }));
    expect(screen.queryByRole('menuitem', { name: /Rétablir la section/ })).toBeNull();
    expect(screen.getByRole('menuitem', { name: /Tout déplier/ })).toBeTruthy();
  });
});

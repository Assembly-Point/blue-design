import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SidePanel } from './SidePanel';
import type { SidePanelNode } from './sidePanelState';

const nodes: SidePanelNode[] = [
  {
    id: 'farm',
    label: 'Bleuet',
    heading: true,
    children: [
      { id: '/', label: 'Dashboard', href: '/' },
      {
        id: 'grow',
        label: 'Growing',
        children: [
          { id: '/app/orchard', label: 'Orchard', href: '/app/orchard' },
          { id: '/app/irrigation', label: 'Irrigation', href: '/app/irrigation' },
        ],
      },
      {
        id: 'harvest',
        label: 'Harvest',
        children: [{ id: '/app/kitchen', label: 'Kitchen', href: '/app/kitchen' }],
      },
    ],
  },
];

const panel = (current: string) => (
  <SidePanel
    id="test"
    nodes={nodes}
    current={current}
    ariaLabel="Menu"
    header={() => <div>header</div>}
    footer={() => <div>footer</div>}
  />
);

const link = (name: string) => screen.queryByRole('link', { name });

describe('SidePanel', () => {
  it('opens only the section that holds the current page and marks the page', () => {
    render(panel('/app/orchard'));
    expect(link('Orchard')?.getAttribute('aria-current')).toBe('page');
    expect(link('Irrigation')).toBeTruthy();
    expect(link('Kitchen')).toBeNull();
    expect(screen.getByRole('button', { name: 'Growing' }).getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(screen.getByRole('button', { name: 'Harvest' }).getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('shows the group heading as a caption, not as a button', () => {
    render(panel('/'));
    expect(screen.queryByRole('button', { name: 'Bleuet' })).toBeNull();
    const group = screen.getByRole('group', { name: 'Bleuet' });
    expect(within(group).getByRole('link', { name: 'Dashboard' })).toBeTruthy();
  });

  it('opens a section by hand and closes the others', () => {
    render(panel('/app/orchard'));
    fireEvent.click(screen.getByRole('button', { name: 'Harvest' }));
    expect(link('Kitchen')).toBeTruthy();
    expect(link('Orchard')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Harvest' }));
    expect(link('Kitchen')).toBeNull();
  });

  it('follows the page again when the path changes', () => {
    const { rerender } = render(panel('/app/orchard'));
    fireEvent.click(screen.getByRole('button', { name: 'Harvest' }));
    rerender(panel('/app/kitchen'));
    expect(link('Kitchen')?.getAttribute('aria-current')).toBe('page');
    expect(link('Orchard')).toBeNull();
  });

  it('keeps the header and the footer outside the scrolling list', () => {
    render(panel('/'));
    const list = screen.getByText('Dashboard').closest('.overflow-y-auto');
    expect(list).toBeTruthy();
    expect(list?.contains(screen.getByText('header'))).toBe(false);
    expect(list?.contains(screen.getByText('footer'))).toBe(false);
  });

  it('shows no drag grips or hide buttons until customize mode', () => {
    render(panel('/app/orchard'));
    expect(screen.queryByRole('button', { name: /^Hide: / })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Hide and reorder' }));
    expect(screen.getByRole('button', { name: 'Hide: Dashboard' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Move down: Dashboard' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('button', { name: /^Hide: / })).toBeNull();
  });

  it('hides an item in customize mode and keeps it hidden afterwards', () => {
    render(panel('/app/orchard'));
    fireEvent.click(screen.getByRole('button', { name: 'Hide and reorder' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hide: Dashboard' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(link('Dashboard')).toBeNull();
  });
});
